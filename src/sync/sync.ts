import { db, DB_VERSION } from '../db/db'
import type { Photo } from '../db/types'
import { AuthError, deleteFile, downloadBlob, downloadJson, listFiles, uploadFile } from './drive'
import { cachedToken, clearToken, isConnected, signIn } from './googleAuth'
import { merge, type PhotoMeta, type Snapshot } from './merge'
import { getLastSyncAt, setLastSyncAt, setSyncState } from './status'

const DATA_FILE = 'sync.json'
const photoFile = (id: string) => `photo-${id}.jpg`

/** What's stored in Drive's sync.json. */
interface SyncFile extends Snapshot {
  app: 'second-brain'
  dbVersion: number
  savedAt: number
}

let running = false

/** First-time setup from Settings: sign in to Google, then do a first sync. Must be called from a tap. */
export async function connectDrive(): Promise<void> {
  try {
    await signIn()
  } catch (e) {
    return setSyncState({ kind: 'error', message: (e as Error).message })
  }
  await runSync(true)
}

/**
 * Syncs this phone with Google Drive.
 * `interactive` = started by a tap, so we may open Google's sign-in window if needed.
 * Automatic syncs never pop up a window; they just wait for your next tap.
 */
export async function runSync(interactive: boolean): Promise<void> {
  if (running || !isConnected()) return
  running = true
  try {
    let token = cachedToken()
    if (!token) {
      if (!interactive) return setSyncState({ kind: 'needs-sign-in', lastSyncAt: getLastSyncAt() })
      token = await signIn()
    }
    try {
      await syncWith(token)
    } catch (e) {
      if (!(e instanceof AuthError)) throw e
      clearToken() // Google says the token is stale
      if (!interactive) return setSyncState({ kind: 'needs-sign-in', lastSyncAt: getLastSyncAt() })
      await syncWith(await signIn())
    }
    setLastSyncAt(Date.now())
    setSyncState({ kind: 'idle', lastSyncAt: getLastSyncAt() })
  } catch (e) {
    setSyncState({ kind: 'error', message: (e as Error).message, lastSyncAt: getLastSyncAt() })
  } finally {
    running = false
  }
}

async function syncWith(token: string) {
  const step = (message: string) => setSyncState({ kind: 'syncing', message })

  // 1. What's in Drive?
  step('Checking Google Drive…')
  const files = await listFiles(token)
  const dataId = files.get(DATA_FILE)
  const remote: SyncFile | null = dataId ? await downloadJson<SyncFile>(token, dataId) : null
  if (remote && remote.dbVersion > DB_VERSION) {
    throw new Error('Drive has data from a newer version of the app. Update the app on this phone first (close and reopen it).')
  }

  // 2. Merge with this phone's copy.
  step('Merging…')
  const local = await localSnapshot()
  const merged = merge(local, remote ?? { items: [], events: [], photos: [], tombstones: [] })

  // 3. Save the merged result on the phone.
  await applyLocally(merged)

  // 4. Photos: upload ones Drive is missing, download ones the phone is missing, tidy up deleted ones.
  const wanted = new Set(merged.photos.map((p) => p.id))
  const toUpload = local.photos.filter((p) => wanted.has(p.id) && !files.has(photoFile(p.id)))
  for (const [i, p] of toUpload.entries()) {
    step(`Uploading photos ${i + 1}/${toUpload.length}…`)
    const photo = await db.photos.get(p.id)
    if (photo) await uploadFile(token, photoFile(p.id), photo.blob)
  }
  const haveLocally = new Set((await db.photos.toCollection().primaryKeys()) as string[])
  const toDownload = merged.photos.filter((p) => !haveLocally.has(p.id) && files.has(photoFile(p.id)))
  for (const [i, p] of toDownload.entries()) {
    step(`Downloading photos ${i + 1}/${toDownload.length}…`)
    const raw = await downloadBlob(token, files.get(photoFile(p.id))!)
    const { mime, ...meta } = p
    await db.photos.put({ ...meta, blob: new Blob([raw], { type: mime }) } satisfies Photo)
  }
  for (const [name, id] of files) {
    const m = /^photo-(.+)\.jpg$/.exec(name)
    if (m && !wanted.has(m[1])) await deleteFile(token, id).catch(() => {}) // not critical if it fails
  }

  // 5. Upload the merged data last, so Drive never lists a photo that isn't uploaded yet.
  step('Saving to Google Drive…')
  const out: SyncFile = { app: 'second-brain', dbVersion: DB_VERSION, savedAt: Date.now(), ...merged }
  await uploadFile(token, DATA_FILE, new Blob([JSON.stringify(out)], { type: 'application/json' }), dataId)
}

async function localSnapshot(): Promise<Snapshot> {
  const [items, events, photos, tombstones] = await Promise.all([
    db.items.toArray(),
    db.events.toArray(),
    db.photos.toArray(),
    db.tombstones.toArray(),
  ])
  return {
    items,
    events,
    photos: photos.map(({ blob, ...meta }): PhotoMeta => ({ ...meta, mime: blob.type || 'image/jpeg' })),
    tombstones,
  }
}

/**
 * Writes the merged copy into the phone's database, all-or-nothing.
 * Each item is checked again *inside* the transaction, so an edit you made
 * while sync was running is never overwritten by an older copy.
 */
async function applyLocally(m: Snapshot) {
  await db.transaction('rw', [db.items, db.events, db.photos, db.tombstones], async () => {
    await db.tombstones.bulkPut(m.tombstones)
    const deletedAt = new Map(m.tombstones.map((t) => [t.key, t.deletedAt]))

    const curItems = await db.items.bulkGet(m.items.map((i) => i.id))
    await db.items.bulkPut(m.items.filter((it, i) => !curItems[i] || curItems[i]!.updatedAt < it.updatedAt))
    const localItems = await db.items.toArray()
    await db.items.bulkDelete(localItems.filter((i) => (deletedAt.get(`item:${i.id}`) ?? -1) >= i.updatedAt).map((i) => i.id))

    const curEvents = await db.events.bulkGet(m.events.map((e) => e.id))
    await db.events.bulkPut(m.events.filter((e, i) => !curEvents[i] || (curEvents[i]!.at ?? 0) < (e.at ?? 0)))
    const localEvents = await db.events.toArray()
    await db.events.bulkDelete(localEvents.filter((e) => (deletedAt.get(`event:${e.id}`) ?? -1) >= (e.at ?? 0)).map((e) => e.id))

    const localPhotoIds = (await db.photos.toCollection().primaryKeys()) as string[]
    await db.photos.bulkDelete(localPhotoIds.filter((id) => deletedAt.has(`photo:${id}`)))
  })
}

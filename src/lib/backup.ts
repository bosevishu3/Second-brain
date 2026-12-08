import { db, DB_VERSION } from '../db/db'
import type { Item, Photo, XpEvent } from '../db/types'
import { backfillEvents } from './xp'

// Backup file layout (one .zip):
//   data.json        -> { app, formatVersion, dbVersion, exportedAt, items, photos }
//   photos/<id>.jpg  -> one file per photo
const APP = 'second-brain'
const FORMAT_VERSION = 1

type PhotoMeta = Omit<Photo, 'blob'> & { file: string; mime: string }

interface BackupData {
  app: string
  formatVersion: number
  dbVersion: number
  exportedAt: string
  items: Item[]
  photos: PhotoMeta[]
  events?: XpEvent[] // XP log (added in Stage 4; older backups don't have it)
}

export async function exportZip(): Promise<{ blob: Blob; filename: string }> {
  const [items, photos, events] = await Promise.all([db.items.toArray(), db.photos.toArray(), db.events.toArray()])
  const { default: JSZip } = await import('jszip') // loaded only when needed
  const zip = new JSZip()
  const photoMeta: PhotoMeta[] = []
  for (const p of photos) {
    const file = `photos/${p.id}.jpg`
    // JPEGs are already compressed, so 'STORE' (no extra compression) is faster.
    zip.file(file, p.blob, { compression: 'STORE' })
    const { blob, ...meta } = p
    photoMeta.push({ ...meta, file, mime: blob.type || 'image/jpeg' })
  }
  const data: BackupData = {
    app: APP,
    formatVersion: FORMAT_VERSION,
    dbVersion: DB_VERSION,
    exportedAt: new Date().toISOString(),
    items,
    photos: photoMeta,
    events,
  }
  zip.file('data.json', JSON.stringify(data, null, 2))
  const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' })
  const date = new Date().toISOString().slice(0, 10)
  return { blob, filename: `second-brain-backup-${date}.zip` }
}

/** Reads a backup zip and checks it. Does not change the database yet. */
export async function readBackup(file: Blob) {
  const { default: JSZip } = await import('jszip')
  const zip = await JSZip.loadAsync(file)
  const dataFile = zip.file('data.json')
  if (!dataFile) throw new Error('This zip has no data.json — is it a Second Brain backup?')
  const data = JSON.parse(await dataFile.async('string')) as BackupData
  if (data.app !== APP || !Array.isArray(data.items)) {
    throw new Error('This file is not a Second Brain backup.')
  }
  if (data.formatVersion > FORMAT_VERSION || data.dbVersion > DB_VERSION) {
    throw new Error('This backup was made by a newer version of the app. Update the app first.')
  }
  const photos: Photo[] = []
  for (const meta of data.photos ?? []) {
    const f = zip.file(meta.file)
    if (!f) throw new Error(`Backup is missing ${meta.file}`)
    const raw = await f.async('blob')
    const blob = new Blob([raw], { type: meta.mime })
    const { file: _file, mime: _mime, ...rest } = meta
    photos.push({ ...rest, blob })
  }
  // Old backups have no XP log, so work it out from the items.
  const events = data.events ?? backfillEvents(data.items)
  return { items: data.items, photos, events, exportedAt: data.exportedAt }
}

/** Replaces everything in the database with the backup's contents. All-or-nothing. */
export async function restoreBackup(backup: { items: Item[]; photos: Photo[]; events: XpEvent[] }) {
  await db.transaction('rw', [db.items, db.photos, db.events], async () => {
    await db.items.clear()
    await db.photos.clear()
    await db.events.clear()
    await db.items.bulkAdd(backup.items)
    await db.photos.bulkAdd(backup.photos)
    await db.events.bulkAdd(backup.events)
  })
}

/** Makes the browser download a Blob as a file. */
export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

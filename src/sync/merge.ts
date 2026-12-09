import type { Item, Photo, Tombstone, XpEvent } from '../db/types'

/** A photo's details without the picture itself (the picture is a separate file in Drive). */
export type PhotoMeta = Omit<Photo, 'blob'> & { mime: string }

/** Everything that gets synced, as plain data. */
export interface Snapshot {
  items: Item[]
  events: XpEvent[]
  photos: PhotoMeta[]
  tombstones: Tombstone[]
}

/**
 * Combines two copies (this phone + Drive) into one. Order doesn't matter: merge(a, b) = merge(b, a).
 * - Items: the one changed most recently (updatedAt) wins.
 * - Deletions (tombstones) win only if they happened after the last change.
 * - XP events: same idea, using the time they were earned.
 * - Photos never change, so: keep unless deleted.
 */
export function merge(a: Snapshot, b: Snapshot): Snapshot {
  // 1. Deletions from both sides (if both deleted it, keep the later time).
  const tomb = new Map<string, number>()
  for (const t of [...a.tombstones, ...b.tombstones]) tomb.set(t.key, Math.max(tomb.get(t.key) ?? 0, t.deletedAt))
  const deletedAfter = (key: string, time: number) => (tomb.get(key) ?? -1) >= time

  // 2. Items: newest wins.
  const items = new Map<string, Item>()
  for (const it of [...a.items, ...b.items]) {
    const cur = items.get(it.id)
    if (!cur || it.updatedAt > cur.updatedAt) items.set(it.id, it)
  }

  // 3. XP events: same id = same reward; keep the most recently earned copy.
  const events = new Map<string, XpEvent>()
  for (const e of [...a.events, ...b.events]) {
    const cur = events.get(e.id)
    if (!cur || (e.at ?? 0) > (cur.at ?? 0)) events.set(e.id, e)
  }

  // 4. Photos.
  const photos = new Map<string, PhotoMeta>()
  for (const p of [...a.photos, ...b.photos]) photos.set(p.id, p)

  return {
    items: [...items.values()].filter((i) => !deletedAfter(`item:${i.id}`, i.updatedAt)),
    events: [...events.values()].filter((e) => !deletedAfter(`event:${e.id}`, e.at ?? 0)),
    photos: [...photos.values()].filter((p) => !tomb.has(`photo:${p.id}`)),
    tombstones: [...tomb].map(([key, deletedAt]) => ({ key, deletedAt })),
  }
}

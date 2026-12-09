import Dexie, { type EntityTable } from 'dexie'
import type { Item, Photo, Tombstone, XpEvent } from './types'
import { backfillEvents } from '../lib/xp'

// The database. IndexedDB lives inside the browser on the phone.
//
// RULE: never edit an existing version() block once it has shipped.
// To change the schema, add a new db.version(N + 1) block with an
// .upgrade() function that migrates old data. That way nothing is lost.
export const db = new Dexie('second-brain') as Dexie & {
  items: EntityTable<Item, 'id'>
  photos: EntityTable<Photo, 'id'>
  events: EntityTable<XpEvent, 'id'>
  tombstones: EntityTable<Tombstone, 'key'>
}

// Version 1 (Stage 1). Only the fields listed here are indexed (searchable
// quickly); every other field is still stored. Booleans can't be indexed in
// IndexedDB, so pinned/archived/inbox are filtered in code.
db.version(1).stores({
  items: 'id, type, createdAt, updatedAt, *tags',
  photos: 'id, itemId',
})

// Version 2 (Stage 3): adds an index on `dailyDate` so today's daily note is found instantly.
// No .upgrade() needed: existing items simply don't have a dailyDate, so nothing to convert.
db.version(2).stores({
  items: 'id, type, createdAt, updatedAt, *tags, dailyDate',
  photos: 'id, itemId',
})

// Version 3 (Stage 4): adds the `events` table (XP log).
// The upgrade gives you XP for what you'd already done: written daily notes and finished tasks.
db.version(3)
  .stores({
    items: 'id, type, createdAt, updatedAt, *tags, dailyDate',
    photos: 'id, itemId',
    events: 'id, date',
  })
  .upgrade(async (tx) => {
    const items = (await tx.table('items').toArray()) as Item[]
    await tx.table('events').bulkPut(backfillEvents(items))
  })

// Version 4 (Stage 5): adds `tombstones` — remembers deletions so Google Drive sync
// doesn't bring deleted things back. Nothing to convert: there were no tombstones before.
db.version(4).stores({
  items: 'id, type, createdAt, updatedAt, *tags, dailyDate',
  photos: 'id, itemId',
  events: 'id, date',
  tombstones: 'key',
})

/** Bump this whenever you add a db.version() above. Saved in exports. */
export const DB_VERSION = 4

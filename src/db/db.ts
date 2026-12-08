import Dexie, { type EntityTable } from 'dexie'
import type { Item, Photo } from './types'

// The database. IndexedDB lives inside the browser on the phone.
//
// RULE: never edit an existing version() block once it has shipped.
// To change the schema, add a new db.version(N + 1) block with an
// .upgrade() function that migrates old data. That way nothing is lost.
export const db = new Dexie('second-brain') as Dexie & {
  items: EntityTable<Item, 'id'>
  photos: EntityTable<Photo, 'id'>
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

/** Bump this whenever you add a db.version() above. Saved in exports. */
export const DB_VERSION = 2

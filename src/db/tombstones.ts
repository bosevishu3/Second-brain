import { db } from './db'

/** Records that things were deleted on purpose (see Tombstone in types.ts). */
export async function addTombstones(keys: string[]) {
  const deletedAt = Date.now()
  await db.tombstones.bulkPut(keys.map((key) => ({ key, deletedAt })))
}

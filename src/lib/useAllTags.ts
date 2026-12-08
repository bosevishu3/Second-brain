import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'

/** Every tag used on any item, A–Z. Uses the `*tags` index, so it's fast. */
export function useAllTags(): string[] {
  return useLiveQuery(async () => (await db.items.orderBy('tags').uniqueKeys()) as string[], []) ?? []
}

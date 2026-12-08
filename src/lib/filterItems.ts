import { getRating, getStatus } from '../db/meta'
import type { Item, ItemType } from '../db/types'

export type SortBy = 'updated' | 'created' | 'rating'

export interface Filters {
  type: ItemType | null
  tag: string | null
  status: string | null
  minRating: number // 0 = any
  sort: SortBy
  archived: boolean
}

/** Keeps the items that match every filter, then sorts them (pinned first). */
export function filterItems(items: Item[], f: Filters): Item[] {
  const out = items.filter(
    (i) =>
      i.archived === f.archived &&
      (!f.type || i.type === f.type) &&
      (!f.tag || i.tags.includes(f.tag)) &&
      (!f.status || getStatus(i) === f.status) &&
      (!f.minRating || (getRating(i) ?? 0) >= f.minRating),
  )
  const key: Record<SortBy, (i: Item) => number> = {
    updated: (i) => i.updatedAt,
    created: (i) => i.createdAt,
    rating: (i) => getRating(i) ?? 0, // unrated items go last
  }
  return out.sort(
    (a, b) =>
      Number(b.pinned) - Number(a.pinned) || key[f.sort](b) - key[f.sort](a) || b.updatedAt - a.updatedAt,
  )
}

/** Reads filters from the page address (?type=book&tag=fiction…). */
export function filtersFromParams(p: URLSearchParams): Filters {
  return {
    type: (p.get('type') as ItemType) || null,
    tag: p.get('tag'),
    status: p.get('status'),
    minRating: Number(p.get('rating')) || 0,
    sort: (p.get('sort') as SortBy) || 'updated',
    archived: p.get('archived') === '1',
  }
}

export function filtersToParams(f: Filters): URLSearchParams {
  const p = new URLSearchParams()
  if (f.type) p.set('type', f.type)
  if (f.tag) p.set('tag', f.tag)
  if (f.status) p.set('status', f.status)
  if (f.minRating) p.set('rating', String(f.minRating))
  if (f.sort !== 'updated') p.set('sort', f.sort)
  if (f.archived) p.set('archived', '1')
  return p
}

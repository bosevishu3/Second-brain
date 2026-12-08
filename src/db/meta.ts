import type { Item, ItemType } from './types'

/** The statuses each type can have, in display order. Types not listed have no status. */
export const STATUS_OPTIONS: Partial<Record<ItemType, { value: string; label: string }[]>> = {
  task: [
    { value: 'open', label: 'Open' },
    { value: 'done', label: 'Done' },
  ],
  music: [
    { value: 'to-listen', label: 'To listen' },
    { value: 'listened', label: 'Listened' },
    { value: 'favourite', label: 'Favourite ❤️' },
  ],
  book: [
    { value: 'to-read', label: 'To read' },
    { value: 'reading', label: 'Reading' },
    { value: 'done', label: 'Done' },
    { value: 'dropped', label: 'Dropped' },
  ],
  plan: [
    { value: 'idea', label: 'Idea' },
    { value: 'active', label: 'Active' },
    { value: 'done', label: 'Done' },
  ],
}

export function getStatus(item: Item): string | undefined {
  if (item.type === 'task') return item.done ? 'done' : 'open'
  if (item.type === 'music' || item.type === 'book' || item.type === 'plan') return item.status
  return undefined
}

export function statusLabel(item: Item): string | undefined {
  const s = getStatus(item)
  return STATUS_OPTIONS[item.type]?.find((o) => o.value === s)?.label
}

/** Types that have a 1–5 rating. */
export const RATED_TYPES: ItemType[] = ['place', 'music', 'book']

export function getRating(item: Item): number | undefined {
  return 'rating' in item ? item.rating : undefined
}

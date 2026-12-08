// The shape of everything stored in the app.
// Every entry is an "Item". All Items share BaseItem's fields,
// and each type adds a few of its own.

export type ItemType = 'thought' | 'task' | 'place'

export const ITEM_TYPES: { type: ItemType; label: string; icon: string }[] = [
  { type: 'thought', label: 'Thought', icon: '💭' },
  { type: 'task', label: 'Task', icon: '✅' },
  { type: 'place', label: 'Place', icon: '📍' },
]

export interface BaseItem {
  id: string
  type: ItemType
  title: string
  body: string // markdown
  tags: string[]
  createdAt: number // ms since 1970 (Date.now())
  updatedAt: number
  pinned: boolean
  archived: boolean
  /** true = captured but not sorted yet (shows in Inbox) */
  inbox: boolean
}

export interface ThoughtItem extends BaseItem {
  type: 'thought'
}

export type Priority = 'low' | 'med' | 'high'

export interface TaskItem extends BaseItem {
  type: 'task'
  due?: string // 'YYYY-MM-DD'
  priority: Priority
  done: boolean
  projectId?: string
}

export type PlaceCategory = 'food' | 'travel' | 'cafe' | 'other'

export interface PlaceItem extends BaseItem {
  type: 'place'
  category: PlaceCategory
  location: { name: string; lat?: number; lng?: number }
  visitedOn?: string // 'YYYY-MM-DD'
  photos: string[] // ids into the photos table, in display order
  rating?: number // 1–5
  dishes: string[]
  tasteNotes: string
  priceLevel?: number // 1–4 (₹ to ₹₹₹₹)
  wouldReturn?: boolean
  withWhom?: string
}

export type Item = ThoughtItem | TaskItem | PlaceItem

/** A compressed photo, stored as a Blob in IndexedDB. */
export interface Photo {
  id: string
  itemId: string
  blob: Blob
  width: number
  height: number
  createdAt: number
}

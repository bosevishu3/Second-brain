// The shape of everything stored in the app.
// Every entry is an "Item". All Items share BaseItem's fields,
// and each type adds a few of its own.

export type ItemType = 'thought' | 'task' | 'place' | 'music' | 'book' | 'study' | 'plan' | 'habit'

export const ITEM_TYPES: { type: ItemType; label: string; icon: string }[] = [
  { type: 'thought', label: 'Thought', icon: '💭' },
  { type: 'task', label: 'Task', icon: '✅' },
  { type: 'place', label: 'Place', icon: '📍' },
  { type: 'music', label: 'Music', icon: '🎵' },
  { type: 'book', label: 'Book', icon: '📖' },
  { type: 'study', label: 'Study', icon: '🧠' },
  { type: 'plan', label: 'Plan', icon: '🎯' },
  { type: 'habit', label: 'Habit', icon: '🔁' },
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
  /** Set only on daily notes: the day this note belongs to, 'YYYY-MM-DD'. */
  dailyDate?: string
}

export type Priority = 'low' | 'med' | 'high'

export interface TaskItem extends BaseItem {
  type: 'task'
  due?: string // 'YYYY-MM-DD'
  priority: Priority
  done: boolean
  /** when it was ticked done (ms) — used for XP */
  doneAt?: number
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

export interface MusicItem extends BaseItem {
  type: 'music'
  artist: string
  kind: 'song' | 'album' | 'artist'
  recommendedBy?: string
  link?: string
  status: 'to-listen' | 'listened' | 'favourite'
  rating?: number // 1–5
  mood?: string
}

export interface BookItem extends BaseItem {
  type: 'book'
  author: string
  status: 'to-read' | 'reading' | 'done' | 'dropped'
  rating?: number // 1–5
  startedOn?: string // 'YYYY-MM-DD'
  finishedOn?: string
  highlights: string[]
}

/** One flashcard. nextReview/interval/ease are for spaced repetition (Stage 4). */
export interface Flashcard {
  q: string
  a: string
  nextReview: string // 'YYYY-MM-DD'
  interval: number // days until the next review
  ease: number // how "easy" the card is; 2.5 is the usual starting value
}

export interface StudyItem extends BaseItem {
  type: 'study'
  subject: string
  source?: string
  flashcards: Flashcard[]
}

export interface PlanItem extends BaseItem {
  type: 'plan'
  goal: string
  deadline?: string // 'YYYY-MM-DD'
  status: 'idea' | 'active' | 'done'
}

/** Something you do every day. `checkins` = the days you did it, 'YYYY-MM-DD', oldest first. */
export interface HabitItem extends BaseItem {
  type: 'habit'
  checkins: string[]
}

export type Item = ThoughtItem | TaskItem | PlaceItem | MusicItem | BookItem | StudyItem | PlanItem | HabitItem

/** A compressed photo, stored as a Blob in IndexedDB. */
export interface Photo {
  id: string
  itemId: string
  blob: Blob
  width: number
  height: number
  createdAt: number
}

/**
 * One "you earned XP" record. `id` is a key that makes each reward unique
 * (e.g. "task:<id>" can only be earned once; un-doing the task deletes it).
 */
export interface XpEvent {
  id: string
  date: string // 'YYYY-MM-DD' the XP counts for
  kind: 'task' | 'habit' | 'daily' | 'review'
  xp: number
  itemId: string
  /** when it was earned (ms) — lets sync tell "earned again" from "taken back". Old events: missing. */
  at?: number
}

/**
 * A note that something was deleted on purpose, so syncing doesn't bring it back.
 * key = "item:<id>", "photo:<id>" or "event:<id>".
 */
export interface Tombstone {
  key: string
  deletedAt: number // ms
}

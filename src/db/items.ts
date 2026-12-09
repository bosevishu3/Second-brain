import { db } from './db'
import { newId } from '../lib/id'
import type { BaseItem, Item, ItemType, TaskItem } from './types'
import { award, unaward } from './xp'
import { addTombstones } from './tombstones'
import { dailyEvent, habitEvent, taskEvent } from '../lib/xp'
import { isoDate } from '../lib/format'

/** Builds a brand-new Item of the given type with sensible defaults. */
export function makeItem(type: ItemType, title = '', body = ''): Item {
  const now = Date.now()
  const base: Omit<BaseItem, 'type'> = {
    id: newId(),
    title,
    body,
    tags: [],
    createdAt: now,
    updatedAt: now,
    pinned: false,
    archived: false,
    inbox: true,
  }
  switch (type) {
    case 'thought':
      return { ...base, type }
    case 'task':
      return { ...base, type, priority: 'med', done: false }
    case 'place':
      return { ...base, type, category: 'food', location: { name: '' }, photos: [], dishes: [], tasteNotes: '' }
    case 'music':
      return { ...base, type, artist: '', kind: 'song', status: 'to-listen' }
    case 'book':
      return { ...base, type, author: '', status: 'to-read', highlights: [] }
    case 'study':
      return { ...base, type, subject: '', flashcards: [] }
    case 'plan':
      return { ...base, type, goal: '', status: 'idea' }
    case 'habit':
      return { ...base, type, checkins: [] }
  }
}

export async function addItem(item: Item) {
  await db.items.add(item)
  return item.id
}

/** Saves the whole item, stamping updatedAt. Also gives/takes back XP where it applies. */
export async function saveItem(item: Item) {
  await db.items.put({ ...item, updatedAt: Date.now() })
  if (item.type === 'task') await syncTaskXp(item)
  if (item.type === 'thought' && item.dailyDate && item.body.trim()) await award(dailyEvent(item.id, item.dailyDate))
}

/** Ticks a task done/not done from a list (with XP). */
export async function setTaskDone(task: TaskItem, done: boolean) {
  const doneAt = done ? Date.now() : undefined
  await patchItem(task.id, { done, doneAt })
  await syncTaskXp({ ...task, done, doneAt })
}

async function syncTaskXp(task: TaskItem) {
  if (task.done) await award(taskEvent(task, isoDate(task.doneAt ?? Date.now())))
  else await unaward(`task:${task.id}`)
}

/** Changes a few fields of an item. */
export async function patchItem(id: string, changes: Partial<BaseItem> & Record<string, unknown>) {
  await db.items.update(id, { ...changes, updatedAt: Date.now() } as never)
}

/** Deletes an item and all of its photos. Tasks of a deleted Plan are kept, just unlinked. */
export async function deleteItem(id: string) {
  // (XP already earned from this item is kept)
  await db.transaction('rw', [db.items, db.photos, db.tombstones], async () => {
    const photoIds = (await db.photos.where('itemId').equals(id).primaryKeys()) as string[]
    await db.photos.bulkDelete(photoIds)
    await db.items
      .filter((i) => i.type === 'task' && i.projectId === id)
      .modify((t) => {
        delete (t as { projectId?: string }).projectId
        t.updatedAt = Date.now() // so sync knows the task changed
      })
    await db.items.delete(id)
    await addTombstones([`item:${id}`, ...photoIds.map((p) => `photo:${p}`)])
  })
}

/** Tasks that belong to a Plan. */
export async function tasksOfPlan(planId: string) {
  const all = await db.items.filter((i) => i.type === 'task' && i.projectId === planId).toArray()
  return all.filter((t) => t.type === 'task').sort((a, b) => Number(a.done) - Number(b.done) || a.createdAt - b.createdAt)
}

/** Turns the first line of quick-capture text into a title, the rest into the body. */
export function splitTitleBody(text: string): { title: string; body: string } {
  const trimmed = text.trim()
  const nl = trimmed.indexOf('\n')
  if (nl === -1) return { title: trimmed, body: '' }
  return { title: trimmed.slice(0, nl).trim(), body: trimmed.slice(nl + 1).trim() }
}

/**
 * Finds the daily note for a date ('YYYY-MM-DD'), creating it if it doesn't exist yet.
 * Its title is the date, so other notes can link to it with [[2026-12-08]].
 * Runs in a transaction so two quick taps can't create two notes.
 */
export async function getOrCreateDailyNote(date: string): Promise<string> {
  return db.transaction('rw', db.items, async () => {
    const existing = await db.items.where('dailyDate').equals(date).first()
    if (existing) return existing.id
    const note = { ...makeItem('thought', date), dailyDate: date, tags: ['daily'], inbox: false }
    await db.items.add(note)
    return note.id
  })
}

/** Ticks a habit off for a day, or un-ticks it if it was already ticked. Returns true if now ticked. */
export async function toggleCheckin(id: string, date: string): Promise<boolean> {
  return db.transaction('rw', [db.items, db.events, db.tombstones], async () => {
    const habit = await db.items.get(id)
    if (habit?.type !== 'habit') return false
    const has = habit.checkins.includes(date)
    const checkins = has ? habit.checkins.filter((d) => d !== date) : [...habit.checkins, date].sort()
    await db.items.update(id, { checkins, updatedAt: Date.now() } as never)
    if (has) await unaward(habitEvent(id, date).id)
    else await award(habitEvent(id, date))
    return !has
  })
}

/** Removes one photo from the database (the item's photo list is updated by the caller). */
export async function removePhoto(photoId: string) {
  await db.transaction('rw', db.photos, db.tombstones, async () => {
    await db.photos.delete(photoId)
    await addTombstones([`photo:${photoId}`])
  })
}

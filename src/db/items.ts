import { db } from './db'
import { newId } from '../lib/id'
import type { BaseItem, Item, ItemType, PlaceItem, TaskItem } from './types'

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
      return { ...base, type, priority: 'med', done: false } satisfies TaskItem
    case 'place':
      return {
        ...base,
        type,
        category: 'food',
        location: { name: '' },
        photos: [],
        dishes: [],
        tasteNotes: '',
      } satisfies PlaceItem
  }
}

export async function addItem(item: Item) {
  await db.items.add(item)
  return item.id
}

/** Saves the whole item, stamping updatedAt. */
export async function saveItem(item: Item) {
  await db.items.put({ ...item, updatedAt: Date.now() })
}

/** Changes a few fields of an item. */
export async function patchItem(id: string, changes: Partial<BaseItem> & Record<string, unknown>) {
  await db.items.update(id, { ...changes, updatedAt: Date.now() } as never)
}

/** Deletes an item and all of its photos. */
export async function deleteItem(id: string) {
  await db.transaction('rw', db.items, db.photos, async () => {
    await db.photos.where('itemId').equals(id).delete()
    await db.items.delete(id)
  })
}

/** Turns the first line of quick-capture text into a title, the rest into the body. */
export function splitTitleBody(text: string): { title: string; body: string } {
  const trimmed = text.trim()
  const nl = trimmed.indexOf('\n')
  if (nl === -1) return { title: trimmed, body: '' }
  return { title: trimmed.slice(0, nl).trim(), body: trimmed.slice(nl + 1).trim() }
}

import { statusLabel } from '../db/meta'
import type { Item } from '../db/types'

/** Lowercase and strip accents, so "cafe" finds "Café". */
function norm(s: string): string {
  return s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
}

/** All the searchable text of an item, including its type-specific fields. */
export function itemText(item: Item): string {
  const parts: (string | undefined)[] = [item.title, item.body, item.type, ...item.tags.map((t) => `#${t}`), statusLabel(item)]
  switch (item.type) {
    case 'task':
      parts.push(item.priority)
      break
    case 'place':
      parts.push(item.category, item.location.name, item.tasteNotes, item.withWhom, ...item.dishes)
      break
    case 'music':
      parts.push(item.artist, item.kind, item.mood, item.recommendedBy, item.link)
      break
    case 'book':
      parts.push(item.author, ...item.highlights)
      break
    case 'study':
      parts.push(item.subject, item.source, ...item.flashcards.flatMap((c) => [c.q, c.a]))
      break
    case 'plan':
      parts.push(item.goal)
      break
  }
  return norm(parts.filter(Boolean).join('\n'))
}

/**
 * Finds items containing EVERY word of the query (anywhere, in any field).
 * Title matches rank highest; archived items go to the bottom.
 */
export function searchItems(items: Item[], query: string): Item[] {
  const words = norm(query).split(/\s+/).filter(Boolean)
  if (!words.length) return []
  const scored: { item: Item; score: number }[] = []
  for (const item of items) {
    const text = itemText(item)
    if (!words.every((w) => text.includes(w))) continue
    const title = norm(item.title)
    let score = words.filter((w) => title.includes(w)).length * 3
    if (title.startsWith(words[0])) score += 2
    if (item.archived) score -= 100
    scored.push({ item, score })
  }
  return scored.sort((a, b) => b.score - a.score || b.item.updatedAt - a.item.updatedAt).map((s) => s.item)
}

import type { HabitItem, Item, StudyItem, TaskItem } from '../db/types'

/** Flashcards in a study item that are due for review on or before `today`. */
export function dueCards(item: StudyItem, today: string): number {
  return item.flashcards.filter((c) => c.nextReview <= today).length
}

/** Sorts everything the Today screen needs out of all items. Dates are 'YYYY-MM-DD'. */
export function todayBuckets(all: Item[], today: string) {
  const live = all.filter((i) => !i.archived)
  const openTasks = live.filter((i): i is TaskItem => i.type === 'task' && !i.done && !!i.due)
  const byPriority = (a: TaskItem, b: TaskItem) => rank(b.priority) - rank(a.priority) || a.due!.localeCompare(b.due!)
  return {
    overdue: openTasks.filter((t) => t.due! < today).sort(byPriority),
    dueToday: openTasks.filter((t) => t.due === today).sort(byPriority),
    study: live.filter((i): i is StudyItem => i.type === 'study' && dueCards(i, today) > 0),
    habits: live.filter((i): i is HabitItem => i.type === 'habit').sort((a, b) => a.title.localeCompare(b.title)),
    pinned: live.filter((i) => i.pinned).sort((a, b) => b.updatedAt - a.updatedAt),
  }
}

const rank = (p: TaskItem['priority']) => ({ low: 0, med: 1, high: 2 })[p]

import type { Item, TaskItem, XpEvent } from '../db/types'
import { isoDate } from './format'
import { addDays } from './srs'

// How much XP each action is worth.
export const XP = { task: 10, taskHigh: 15, habit: 5, daily: 5, review: 2 }
export const XP_PER_LEVEL = 100

// ---- The XP event for each kind of action (the id makes each one unique) ----

export const taskEvent = (t: TaskItem, date: string): XpEvent => ({
  id: `task:${t.id}`,
  date,
  kind: 'task',
  xp: t.priority === 'high' ? XP.taskHigh : XP.task,
  itemId: t.id,
})
export const habitEvent = (habitId: string, date: string): XpEvent => ({
  id: `habit:${habitId}:${date}`,
  date,
  kind: 'habit',
  xp: XP.habit,
  itemId: habitId,
})
export const dailyEvent = (noteId: string, date: string): XpEvent => ({
  id: `daily:${date}`,
  date,
  kind: 'daily',
  xp: XP.daily,
  itemId: noteId,
})
export const reviewEvent = (studyId: string, cardIndex: number, date: string): XpEvent => ({
  id: `review:${studyId}:${cardIndex}:${date}`, // each card counts once per day
  date,
  kind: 'review',
  xp: XP.review,
  itemId: studyId,
})

/**
 * Works out XP for things done before XP existed (used when upgrading the
 * database, and when importing an old backup that has no XP in it).
 * Done tasks are dated by when they were last changed — the best guess we have.
 */
export function backfillEvents(items: Item[]): XpEvent[] {
  const events: XpEvent[] = []
  for (const it of items) {
    if (it.type === 'task' && it.done) events.push(taskEvent(it, isoDate(it.doneAt ?? it.updatedAt)))
    if (it.type === 'thought' && it.dailyDate && it.body.trim()) events.push(dailyEvent(it.id, it.dailyDate))
    if (it.type === 'habit') for (const d of it.checkins) events.push(habitEvent(it.id, d))
  }
  return events
}

// ---- Totals ----

export function levelInfo(totalXp: number) {
  return {
    level: Math.floor(totalXp / XP_PER_LEVEL) + 1,
    intoLevel: totalXp % XP_PER_LEVEL,
  }
}

/** Days in a row with any XP, counting back from today (or yesterday, if nothing yet today). */
export function activeStreak(eventDates: Set<string>, today: string): number {
  let day = eventDates.has(today) ? today : addDays(today, -1)
  let n = 0
  while (eventDates.has(day)) {
    n++
    day = addDays(day, -1)
  }
  return n
}

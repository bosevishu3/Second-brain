import type { Flashcard } from '../db/types'

// Spaced repetition (a simplified "SM-2", the method behind Anki).
// interval = days until the card is shown again; ease = how fast that gap grows.

export type Grade = 'again' | 'hard' | 'good' | 'easy'

const MIN_EASE = 1.3

/** Adds whole days to a 'YYYY-MM-DD' date. */
export function addDays(date: string, days: number): string {
  const d = new Date(date + 'T12:00:00') // midday avoids daylight-saving edge cases
  d.setDate(d.getDate() + days)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** How many days until next review for each grade (shown on the buttons). */
export function nextInterval(card: Flashcard, grade: Grade): number {
  const { interval, ease } = card
  switch (grade) {
    case 'again':
      return 0
    case 'hard':
      return Math.max(1, Math.round(interval * 1.2))
    case 'good':
      return interval === 0 ? 1 : Math.max(interval + 1, Math.round(interval * ease))
    case 'easy':
      return interval === 0 ? 4 : Math.max(interval + 2, Math.round(interval * ease * 1.3))
  }
}

/** Returns the card updated after you rate it. */
export function gradeCard(card: Flashcard, grade: Grade, today: string): Flashcard {
  const easeChange = { again: -0.2, hard: -0.15, good: 0, easy: 0.15 }[grade]
  const interval = nextInterval(card, grade)
  return {
    ...card,
    interval,
    ease: Math.max(MIN_EASE, Math.round((card.ease + easeChange) * 100) / 100),
    nextReview: addDays(today, interval),
  }
}

/** "today", "1d", "3w", "2mo" — short label for an interval in days. */
export function intervalLabel(days: number): string {
  if (days === 0) return 'now'
  if (days < 14) return `${days}d`
  if (days < 60) return `${Math.round(days / 7)}w`
  if (days < 365) return `${Math.round(days / 30)}mo`
  return `${(days / 365).toFixed(1)}y`
}

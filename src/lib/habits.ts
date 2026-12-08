import { addDays } from './srs'

/**
 * Current streak: days in a row you did the habit, counting back from today.
 * If today isn't ticked yet, we count from yesterday — the streak isn't broken until the day is over.
 */
export function currentStreak(checkins: string[], today: string): number {
  const done = new Set(checkins)
  let day = done.has(today) ? today : addDays(today, -1)
  let n = 0
  while (done.has(day)) {
    n++
    day = addDays(day, -1)
  }
  return n
}

/** Longest run of days in a row, ever. */
export function bestStreak(checkins: string[]): number {
  const days = [...new Set(checkins)].sort()
  let best = 0
  let run = 0
  days.forEach((d, i) => {
    run = i > 0 && addDays(days[i - 1], 1) === d ? run + 1 : 1
    best = Math.max(best, run)
  })
  return best
}

/** The last `n` days ending today, oldest first, each with whether it was ticked. */
export function lastDays(checkins: string[], today: string, n = 7): { date: string; done: boolean }[] {
  const done = new Set(checkins)
  return Array.from({ length: n }, (_, i) => {
    const date = addDays(today, i - (n - 1))
    return { date, done: done.has(date) }
  })
}

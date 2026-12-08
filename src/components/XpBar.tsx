import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import { todayISO } from '../lib/format'
import { activeStreak, levelInfo, XP_PER_LEVEL } from '../lib/xp'

/** Level, XP progress and your 🔥 streak of active days. Shown on Today. */
export default function XpBar() {
  const today = todayISO()
  const data = useLiveQuery(async () => {
    const events = await db.events.toArray()
    const total = events.reduce((n, e) => n + e.xp, 0)
    const todayXp = events.filter((e) => e.date === today).reduce((n, e) => n + e.xp, 0)
    return { total, todayXp, streak: activeStreak(new Set(events.map((e) => e.date)), today) }
  }, [today])
  if (!data) return null
  const { level, intoLevel } = levelInfo(data.total)

  return (
    <section className="rounded-2xl border border-line bg-surface p-3">
      <div className="flex items-center justify-between text-sm">
        <span className="font-semibold">⭐ Level {level}</span>
        <span className={data.streak ? 'text-amber-400' : 'text-muted'}>
          🔥 {data.streak} day{data.streak === 1 ? '' : 's'}
        </span>
      </div>
      <div
        className="my-2 h-2 overflow-hidden rounded-full bg-surface-2"
        role="progressbar"
        aria-valuenow={intoLevel}
        aria-valuemax={XP_PER_LEVEL}
      >
        <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${intoLevel}%` }} />
      </div>
      <p className="flex justify-between text-xs text-muted">
        <span>
          {intoLevel}/{XP_PER_LEVEL} XP to level {level + 1}
        </span>
        <span>+{data.todayXp} XP today</span>
      </p>
    </section>
  )
}

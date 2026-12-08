import { Link } from 'react-router-dom'
import { toggleCheckin } from '../db/items'
import type { HabitItem } from '../db/types'
import { currentStreak, lastDays } from '../lib/habits'

const WEEKDAY = (date: string) => new Date(date + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'narrow' })

/** A habit on the Today screen: name, 🔥 streak, the last 7 days, and a big tick button. */
export default function HabitRow({ habit, today, onToggle }: { habit: HabitItem; today: string; onToggle?: (nowDone: boolean) => void }) {
  const doneToday = habit.checkins.includes(today)
  const streak = currentStreak(habit.checkins, today)

  return (
    <li className="flex items-center gap-2 rounded-2xl border border-line bg-surface p-2 pl-3">
      <Link to={`/item/${habit.id}`} className="min-w-0 flex-1 py-1">
        <p className="truncate font-medium">{habit.title || 'Untitled habit'}</p>
        <div className="mt-1 flex items-center gap-1" aria-label="Last 7 days">
          {lastDays(habit.checkins, today).map((d) => (
            <span key={d.date} title={d.date} className="flex flex-col items-center text-[9px] text-muted">
              <span className={`h-3 w-3 rounded-full ${d.done ? 'bg-accent' : 'bg-surface-2'}`} />
              {WEEKDAY(d.date)}
            </span>
          ))}
          <span className={`ml-2 text-sm ${streak ? 'text-amber-400' : 'text-muted'}`}>🔥 {streak}</span>
        </div>
      </Link>
      <button
        aria-label={doneToday ? `Undo ${habit.title} for today` : `Mark ${habit.title} done today`}
        aria-pressed={doneToday}
        onClick={async () => {
          // save first; then tell the parent if it asked (note: `onToggle?.(await …)` would
          // skip the save entirely when there's no onToggle!)
          const nowDone = await toggleCheckin(habit.id, today)
          onToggle?.(nowDone)
        }}
        className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl border-2 text-2xl ${
          doneToday ? 'border-accent bg-accent text-accent-fg' : 'border-line text-muted'
        }`}
      >
        {doneToday ? '✓' : ''}
      </button>
    </li>
  )
}

import { toggleCheckin } from '../../db/items'
import type { HabitItem } from '../../db/types'
import { todayISO } from '../../lib/format'
import { bestStreak, currentStreak, lastDays } from '../../lib/habits'
import { Card } from './Field'

/**
 * A habit's page: tick today, see streaks, and a 5-week calendar.
 * Tap any day in the calendar to fix a day you forgot to tick.
 * (Ticks save straight to the database, so they don't go through the form's draft.)
 */
export default function HabitFields({ item, onCheckin }: { item: HabitItem; onCheckin: (checkins: string[]) => void }) {
  const today = todayISO()
  const doneToday = item.checkins.includes(today)

  async function toggle(date: string) {
    await toggleCheckin(item.id, date)
    // keep the form's copy in step so autosave doesn't overwrite the tick
    const has = item.checkins.includes(date)
    onCheckin(has ? item.checkins.filter((d) => d !== date) : [...item.checkins, date].sort())
  }

  const days = lastDays(item.checkins, today, 35)
  return (
    <Card>
      <button
        onClick={() => toggle(today)}
        className={`min-h-14 rounded-2xl text-lg font-semibold ${doneToday ? 'bg-accent text-accent-fg' : 'border-2 border-dashed border-line'}`}
      >
        {doneToday ? '✓ Done today' : 'Tap when done today'}
      </button>
      <div className="grid grid-cols-3 text-center">
        <Stat label="Streak" value={`🔥 ${currentStreak(item.checkins, today)}`} />
        <Stat label="Best" value={`🏆 ${bestStreak(item.checkins)}`} />
        <Stat label="Total" value={`${item.checkins.length}`} />
      </div>
      <div>
        <span className="mb-1 block text-sm text-muted">Last 5 weeks (tap a day to fix it)</span>
        <div className="grid grid-cols-7 gap-1">
          {days.map((d) => (
            <button
              key={d.date}
              onClick={() => toggle(d.date)}
              aria-label={`${d.date}${d.done ? ' done' : ''}`}
              className={`aspect-square min-h-9 rounded-lg text-xs ${d.done ? 'bg-accent text-accent-fg' : 'bg-surface-2 text-muted'} ${
                d.date === today ? 'ring-2 ring-accent' : ''
              }`}
            >
              {Number(d.date.slice(8))}
            </button>
          ))}
        </div>
      </div>
    </Card>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-lg font-semibold">{value}</p>
      <p className="text-xs text-muted">{label}</p>
    </div>
  )
}

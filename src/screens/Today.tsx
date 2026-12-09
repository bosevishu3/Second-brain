import type { ReactNode } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Link } from 'react-router-dom'
import { db } from '../db/db'
import DailyNoteCard from '../components/DailyNoteCard'
import ItemList from '../components/ItemList'
import HabitRow from '../components/HabitRow'
import XpBar from '../components/XpBar'
import SyncPill from '../components/SyncPill'
import { todayISO } from '../lib/format'
import { dueCards, todayBuckets } from '../lib/today'
import type { HabitItem } from '../db/types'

/** What needs attention today: overdue and due tasks, study cards due, pinned items. */
export default function Today() {
  const today = todayISO()
  const b = useLiveQuery(async () => todayBuckets(await db.items.toArray(), today), [today])
  const heading = new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })

  if (!b) return null
  const nothing = !b.habits.length && !b.overdue.length && !b.dueToday.length && !b.study.length && !b.pinned.length
  return (
    <>
      <header className="mb-4">
        <h1 className="text-2xl font-bold">Today</h1>
        <p className="text-sm text-muted">{heading}</p>
        <SyncPill />
      </header>

      <div className="flex flex-col gap-5">
        <XpBar />
        <DailyNoteCard date={today} />
        <Section title="🔁 Habits" count={b.habits.length} right={<HabitsDone habits={b.habits} today={today} />}>
          <ul className="flex flex-col gap-2">
            {b.habits.map((h) => (
              <HabitRow key={h.id} habit={h} today={today} />
            ))}
          </ul>
        </Section>
        <Section title="⚠️ Overdue" count={b.overdue.length} tone="text-danger">
          <ItemList items={b.overdue} empty={null} />
        </Section>
        <Section title="📅 Due today" count={b.dueToday.length}>
          <ItemList items={b.dueToday} empty={null} />
        </Section>
        <Section
          title="🧠 Cards to review"
          count={b.study.length}
          right={
            <Link to="/review" className="flex min-h-11 items-center rounded-xl bg-accent px-4 text-sm font-semibold text-accent-fg">
              ▶ Review {b.study.reduce((n, s) => n + dueCards(s, today), 0)}
            </Link>
          }
        >
          <ItemList
            items={b.study}
            empty={null}
            action={(item) => item.type === 'study' && <span className="px-2 text-sm text-accent">{dueCards(item, today)} due</span>}
          />
        </Section>
        <Section title="📌 Pinned" count={b.pinned.length}>
          <ItemList items={b.pinned} empty={null} />
        </Section>

        {nothing && (
          <div className="py-6 text-center text-muted">
            <p className="text-4xl">✨</p>
            <p className="mt-1">All clear for today.</p>
            <p className="text-sm">Habits, tasks with a due date, study cards and pinned items show up here.</p>
          </div>
        )}
      </div>
    </>
  )
}

function HabitsDone({ habits, today }: { habits: HabitItem[]; today: string }) {
  const done = habits.filter((h) => h.checkins.includes(today)).length
  return <span className={`text-sm ${done === habits.length ? 'text-accent' : 'text-muted'}`}>{done}/{habits.length} today</span>
}

function Section({
  title,
  count,
  tone = '',
  right,
  children,
}: {
  title: string
  count: number
  tone?: string
  right?: ReactNode
  children: ReactNode
}) {
  if (!count) return null
  return (
    <section>
      <div className="mb-2 flex items-center justify-between">
        <h2 className={`text-sm font-semibold ${tone || 'text-muted'}`}>
          {title} <span className="font-normal">({count})</span>
        </h2>
        {right}
      </div>
      {children}
    </section>
  )
}

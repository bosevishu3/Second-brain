import { useLiveQuery } from 'dexie-react-hooks'
import { Link, useNavigate } from 'react-router-dom'
import { db } from '../db/db'
import { getOrCreateDailyNote } from '../db/items'
import { plainSnippet } from '../lib/format'

/** Today's daily note on the Today screen. Tap to open it (it's created the first time). */
export default function DailyNoteCard({ date }: { date: string }) {
  const navigate = useNavigate()
  const note = useLiveQuery(async () => (await db.items.where('dailyDate').equals(date).first()) ?? null, [date])
  const text = note ? plainSnippet(note.body) : ''

  async function open() {
    navigate(`/item/${await getOrCreateDailyNote(date)}`)
  }

  return (
    <section className="rounded-2xl border border-accent/40 bg-accent/10 p-4">
      <div className="mb-1 flex items-center justify-between">
        <h2 className="font-semibold">✍️ Daily note</h2>
        <Link to="/library?tag=daily" className="flex min-h-11 items-center text-sm text-accent">
          Past notes →
        </Link>
      </div>
      <button onClick={open} className="block min-h-12 w-full text-left">
        {text ? (
          <p className="line-clamp-3 text-sm">{text}</p>
        ) : (
          <p className="text-sm text-muted">How's today going? Tap to write…</p>
        )}
      </button>
    </section>
  )
}

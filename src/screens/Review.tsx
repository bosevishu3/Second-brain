import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { db } from '../db/db'
import { patchItem } from '../db/items'
import type { Flashcard, StudyItem } from '../db/types'
import { todayISO } from '../lib/format'
import { gradeCard, intervalLabel, nextInterval, type Grade } from '../lib/srs'
import { award } from '../db/xp'
import { reviewEvent } from '../lib/xp'

type Due = { itemId: string; index: number; subject: string; title: string }

const GRADES: { grade: Grade; label: string; className: string }[] = [
  { grade: 'again', label: 'Again', className: 'bg-danger/20 text-danger' },
  { grade: 'hard', label: 'Hard', className: 'bg-amber-500/20 text-amber-400' },
  { grade: 'good', label: 'Good', className: 'bg-emerald-500/20 text-emerald-400' },
  { grade: 'easy', label: 'Easy', className: 'bg-sky-500/20 text-sky-400' },
]

/** Review due flashcards one at a time. ?item=<id> reviews just one Study item. */
export default function Review() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const only = params.get('item')
  const today = todayISO()

  const [queue, setQueue] = useState<Due[] | null>(null)
  const [card, setCard] = useState<Flashcard | null>(null)
  const [showAnswer, setShowAnswer] = useState(false)
  const [reviewed, setReviewed] = useState(0) // also used to reload the card after each rating

  // Build the list of due cards once, when the screen opens.
  useEffect(() => {
    void (async () => {
      const items = (await db.items.where('type').equals('study').toArray()) as StudyItem[]
      const due: Due[] = []
      for (const it of items) {
        if (it.archived || (only && it.id !== only)) continue
        it.flashcards.forEach((c, index) => {
          if (c.nextReview <= today && c.q.trim()) due.push({ itemId: it.id, index, subject: it.subject, title: it.title })
        })
      }
      setQueue(shuffle(due))
    })()
  }, [only, today])

  // Load the current card fresh from the database.
  const current = queue?.[0]
  useEffect(() => {
    setShowAnswer(false)
    if (!current) return setCard(null)
    void db.items.get(current.itemId).then((it) => setCard(it?.type === 'study' ? (it.flashcards[current.index] ?? null) : null))
  }, [current, reviewed])

  async function grade(g: Grade) {
    if (!current || !card) return
    const item = await db.items.get(current.itemId)
    if (item?.type !== 'study') return
    const flashcards = item.flashcards.map((c, i) => (i === current.index ? gradeCard(c, g, today) : c))
    await patchItem(item.id, { flashcards })
    await award(reviewEvent(item.id, current.index, today))
    setReviewed((n) => n + 1)
    // "Again" puts the card at the back of the line so you see it once more today.
    setQueue((q) => {
      const [first, ...rest] = q ?? []
      return g === 'again' ? [...rest, first] : rest
    })
  }

  if (!queue) return null
  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]">
      <header className="flex items-center gap-2">
        <button onClick={() => navigate(-1)} aria-label="Close review" className="h-11 w-11 text-2xl">
          ✕
        </button>
        <span className="flex-1 text-center text-sm text-muted">
          {queue.length ? `${queue.length} left · ${reviewed} done` : ''}
        </span>
        <span className="w-11" />
      </header>

      {!current ? (
        <div className="flex flex-1 flex-col items-center justify-center text-center">
          <p className="text-5xl">🎉</p>
          <p className="mt-3 text-xl font-semibold">{reviewed ? 'All done for today!' : 'No cards due right now.'}</p>
          {reviewed > 0 && <p className="mt-1 text-muted">You reviewed {reviewed} card{reviewed === 1 ? '' : 's'}.</p>}
          <button onClick={() => navigate(-1)} className="mt-6 min-h-12 rounded-xl bg-accent px-8 font-semibold text-accent-fg">
            Back
          </button>
        </div>
      ) : (
        <>
          <p className="mt-4 text-center text-xs text-muted">
            🧠 {current.subject || current.title}
          </p>
          <div className="flex flex-1 flex-col justify-center gap-6 py-6 text-center">
            <p className="text-2xl font-semibold whitespace-pre-wrap">{card?.q}</p>
            {showAnswer && (
              <>
                <hr className="border-line" />
                <p className="text-xl whitespace-pre-wrap text-accent">{card?.a || <span className="text-muted">(no answer written)</span>}</p>
              </>
            )}
          </div>
          {/* Buttons at the bottom, where your thumb is */}
          {!showAnswer ? (
            <button onClick={() => setShowAnswer(true)} className="min-h-16 rounded-2xl bg-accent text-lg font-semibold text-accent-fg">
              Show answer
            </button>
          ) : (
            <div className="grid grid-cols-4 gap-2">
              {GRADES.map(({ grade: g, label, className }) => (
                <button key={g} onClick={() => grade(g)} className={`flex min-h-16 flex-col items-center justify-center rounded-2xl ${className}`}>
                  <span className="font-semibold">{label}</span>
                  {card && <span className="text-xs opacity-80">{intervalLabel(nextInterval(card, g))}</span>}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}

/** Mixes up the order so you don't learn cards by position. */
function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

import type { Flashcard, Item, StudyItem } from '../../db/types'
import { todayISO } from '../../lib/format'
import { Link } from 'react-router-dom'
import Field, { Card } from './Field'

export default function StudyFields({ item, update }: { item: StudyItem; update: (c: Partial<Item>) => void }) {
  const cards = item.flashcards
  const setCard = (i: number, c: Partial<Flashcard>) =>
    update({ flashcards: cards.map((card, j) => (j === i ? { ...card, ...c } : card)) })

  function addCard() {
    // New cards are due for review today. interval/ease are used by Stage 4's review mode.
    update({ flashcards: [...cards, { q: '', a: '', nextReview: todayISO(), interval: 0, ease: 2.5 }] })
  }

  const due = cards.filter((c) => c.nextReview <= todayISO() && c.q.trim()).length

  return (
    <Card>
      {due > 0 && (
        <Link to={`/review?item=${item.id}`} className="grid min-h-12 place-items-center rounded-xl bg-accent font-semibold text-accent-fg">
          ▶ Review {due} due card{due === 1 ? '' : 's'}
        </Link>
      )}
      <Field label="Subject">
        <input
          value={item.subject}
          onChange={(e) => update({ subject: e.target.value })}
          placeholder="Physics, Spanish, cooking…"
          className="field"
        />
      </Field>
      <Field label="Source">
        <input
          value={item.source ?? ''}
          onChange={(e) => update({ source: e.target.value || undefined })}
          placeholder="Book, course, video link… (optional)"
          className="field"
        />
      </Field>

      <div>
        <span className="mb-1 block text-sm text-muted">Flashcards ({cards.length})</span>
        <ol className="flex flex-col gap-2">
          {cards.map((card, i) => (
            <li key={i} className="rounded-xl bg-surface-2 p-2">
              <div className="flex items-center justify-between">
                <span className="pl-1 text-xs text-muted">
                  Card {i + 1} · {card.nextReview <= todayISO() ? 'due now' : `next ${card.nextReview}`}
                </span>
                <button
                  type="button"
                  aria-label={`Delete card ${i + 1}`}
                  onClick={() => confirm('Delete this card?') && update({ flashcards: cards.filter((_, j) => j !== i) })}
                  className="h-11 w-11 text-muted"
                >
                  ✕
                </button>
              </div>
              <textarea
                value={card.q}
                onChange={(e) => setCard(i, { q: e.target.value })}
                placeholder="Question"
                className="field min-h-11 [field-sizing:content]"
              />
              <textarea
                value={card.a}
                onChange={(e) => setCard(i, { a: e.target.value })}
                placeholder="Answer"
                className="field mt-2 min-h-11 [field-sizing:content]"
              />
            </li>
          ))}
        </ol>
        <button type="button" onClick={addCard} className="mt-2 min-h-11 w-full rounded-xl border border-dashed border-line">
          + Add flashcard
        </button>
      </div>
    </Card>
  )
}

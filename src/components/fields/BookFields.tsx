import type { BookItem, Item } from '../../db/types'
import { STATUS_OPTIONS } from '../../db/meta'
import { todayISO } from '../../lib/format'
import Stars from '../Stars'
import Field, { Card, DateInput, Segmented } from './Field'
import HighlightsInput from './HighlightsInput'

export default function BookFields({ item, update }: { item: BookItem; update: (c: Partial<Item>) => void }) {
  function setStatus(status: BookItem['status']) {
    const changes: Partial<BookItem> = { status }
    // Fill in the dates for you when you start or finish a book.
    if (status === 'reading' && !item.startedOn) changes.startedOn = todayISO()
    if (status === 'done' && !item.finishedOn) changes.finishedOn = todayISO()
    update(changes)
  }
  return (
    <Card>
      <Field label="Author">
        <input value={item.author} onChange={(e) => update({ author: e.target.value })} className="field" />
      </Field>
      <Field label="Status" group>
        <Segmented
          value={item.status}
          onChange={(s) => setStatus((s ?? 'to-read') as BookItem['status'])}
          options={STATUS_OPTIONS.book!}
        />
      </Field>
      <div>
        <span className="mb-1 block text-sm text-muted">Rating</span>
        <Stars value={item.rating} onChange={(rating) => update({ rating })} />
      </div>
      <Field label="Started on" group>
        <DateInput value={item.startedOn} onChange={(startedOn) => update({ startedOn })} />
      </Field>
      <Field label="Finished on" group>
        <DateInput value={item.finishedOn} onChange={(finishedOn) => update({ finishedOn })} />
      </Field>
      <HighlightsInput values={item.highlights} onChange={(highlights) => update({ highlights })} />
    </Card>
  )
}

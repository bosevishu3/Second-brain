import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { addItem, makeItem, splitTitleBody } from '../db/items'
import { ITEM_TYPES, type ItemType } from '../db/types'
import TypeChips from './TypeChips'
import { extractHashtags } from '../lib/tags'

const PLACEHOLDERS: Record<ItemType, string> = {
  thought: "What's on your mind?",
  task: 'What needs doing?',
  place: 'Place name…',
  music: 'Song, album or artist…',
  book: 'Book title…',
  study: 'Topic to study…',
  plan: 'What do you want to achieve?',
  habit: 'A daily habit, e.g. Exercise 20 min',
}

/**
 * The sheet that slides up from the + button.
 * First line of text = title, anything after = body.
 * "Save" keeps it in the Inbox; "Details" saves and opens the full form.
 */
export default function QuickCapture({ onClose }: { onClose: () => void }) {
  const [type, setType] = useState<ItemType>('thought')
  const [text, setText] = useState('')
  const navigate = useNavigate()
  const label = ITEM_TYPES.find((t) => t.type === type)!.label

  async function save(openDetails: boolean) {
    const { text: clean, tags } = extractHashtags(text)
    const { title, body } = splitTitleBody(clean)
    if (!title && !tags.length && !openDetails) return
    const item = { ...makeItem(type, title, body), tags }
    await addItem(item)
    onClose()
    if (openDetails) navigate(`/item/${item.id}`)
  }

  return (
    <div className="fixed inset-0 z-30 flex items-end bg-black/60" onClick={onClose}>
      <div
        role="dialog"
        aria-label="Quick capture"
        className="mx-auto w-full max-w-xl rounded-t-3xl border-t border-line bg-surface p-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-line" />
        <TypeChips value={type} onChange={setType} wrap />
        <textarea
          autoFocus
          rows={4}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={PLACEHOLDERS[type]}
          className="field mt-3 resize-none"
        />
        <p className="mt-1 text-xs text-muted">Tip: type #tags anywhere, e.g. #food #goa</p>
        <div className="mt-3 flex gap-2">
          <button onClick={onClose} className="min-h-12 rounded-xl px-4 text-muted">
            Cancel
          </button>
          <button
            onClick={() => save(true)}
            className="min-h-12 flex-1 rounded-xl border border-line bg-surface-2"
          >
            Details…
          </button>
          <button
            onClick={() => save(false)}
            disabled={!text.trim()}
            className="min-h-12 flex-1 rounded-xl bg-accent font-semibold text-accent-fg disabled:opacity-40"
          >
            Save {label}
          </button>
        </div>
      </div>
    </div>
  )
}

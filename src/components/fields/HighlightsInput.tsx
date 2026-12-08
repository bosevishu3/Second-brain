import { useState } from 'react'

/** Quotes / highlights from a book: a list of longer text blocks. */
export default function HighlightsInput({ values, onChange }: { values: string[]; onChange: (v: string[]) => void }) {
  const [text, setText] = useState('')
  function add() {
    const v = text.trim()
    if (v) onChange([...values, v])
    setText('')
  }
  return (
    <div>
      <span className="mb-1 block text-sm text-muted">Highlights</span>
      <ul className="mb-2 flex flex-col gap-2">
        {values.map((v, i) => (
          <li key={i} className="flex gap-1 rounded-xl border-l-4 border-accent bg-surface-2 py-2 pl-3">
            <p className="flex-1 text-sm whitespace-pre-wrap italic">“{v}”</p>
            <button
              type="button"
              aria-label="Remove highlight"
              onClick={() => confirm('Remove this highlight?') && onChange(values.filter((_, j) => j !== i))}
              className="h-11 w-11 shrink-0 text-muted"
            >
              ✕
            </button>
          </li>
        ))}
      </ul>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="A line worth remembering…"
        className="field min-h-20 [field-sizing:content]"
      />
      <button type="button" onClick={add} disabled={!text.trim()} className="mt-2 min-h-11 w-full rounded-xl bg-surface-2 disabled:opacity-40">
        Add highlight
      </button>
    </div>
  )
}

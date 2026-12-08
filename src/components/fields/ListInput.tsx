import { useState } from 'react'

/** A list of short text entries (e.g. dishes) shown as removable chips. */
export default function ListInput({
  label,
  placeholder,
  values,
  onChange,
}: {
  label: string
  placeholder: string
  values: string[]
  onChange: (v: string[]) => void
}) {
  const [text, setText] = useState('')
  function add() {
    const v = text.trim()
    if (v) onChange([...values, v])
    setText('')
  }
  return (
    <div>
      <span className="mb-1 block text-sm text-muted">{label}</span>
      {values.length > 0 && (
        <ul className="mb-2 flex flex-wrap gap-2">
          {values.map((v, i) => (
            <li key={i} className="flex items-center rounded-full bg-surface-2 pl-3 text-sm">
              {v}
              <button
                type="button"
                aria-label={`Remove ${v}`}
                onClick={() => onChange(values.filter((_, j) => j !== i))}
                className="h-9 w-9 text-muted"
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), add())}
          enterKeyHint="done"
          placeholder={placeholder}
          className="field"
        />
        <button type="button" onClick={add} className="min-h-11 shrink-0 rounded-xl bg-surface-2 px-4">
          Add
        </button>
      </div>
    </div>
  )
}

import { useState } from 'react'
import { normalizeTag } from '../lib/tags'
import { useAllTags } from '../lib/useAllTags'

/** Tag chips with an input. Suggests tags you've used before as you type. */
export default function TagInput({ tags, onChange }: { tags: string[]; onChange: (t: string[]) => void }) {
  const [text, setText] = useState('')
  const all = useAllTags()
  const q = normalizeTag(text)
  const suggestions = all.filter((t) => !tags.includes(t) && (!q || t.includes(q))).slice(0, 8)

  function add(raw: string) {
    const t = normalizeTag(raw)
    if (t && !tags.includes(t)) onChange([...tags, t])
    setText('')
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        {tags.map((t) => (
          <span key={t} className="flex items-center rounded-full bg-accent/20 pl-3 text-sm text-accent">
            #{t}
            <button type="button" aria-label={`Remove tag ${t}`} onClick={() => onChange(tags.filter((x) => x !== t))} className="h-9 w-9">
              ✕
            </button>
          </span>
        ))}
        <input
          value={text}
          onChange={(e) => {
            // typing a space or comma finishes the tag
            const v = e.target.value
            if (/[\s,]$/.test(v)) add(v)
            else setText(v)
          }}
          onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), add(text))}
          onBlur={() => text && add(text)}
          enterKeyHint="done"
          placeholder={tags.length ? 'Add tag…' : '# Add tags…'}
          className="min-h-11 min-w-28 flex-1 bg-transparent text-base outline-none placeholder:text-muted"
        />
      </div>
      {text && suggestions.length > 0 && (
        <div className="mt-1 flex flex-wrap gap-2">
          {suggestions.map((t) => (
            <button
              key={t}
              type="button"
              // onMouseDown + preventDefault keeps the keyboard open while picking
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => add(t)}
              className="min-h-11 rounded-full border border-line px-3 text-sm text-muted"
            >
              #{t}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

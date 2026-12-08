import { useLayoutEffect, useRef, useState } from 'react'
import { useLinkSuggest } from '../lib/useLinkSuggest'
import MarkdownView from './MarkdownView'

/**
 * Markdown notes. "Write" to type, "Preview" to see it formatted with tappable [[links]].
 * Opens in Preview when there's already text; tap the preview to start editing.
 */
export default function BodyEditor({
  value,
  onChange,
  itemId,
}: {
  value: string
  onChange: (v: string) => void
  itemId?: string
}) {
  const [preview, setPreview] = useState(() => value.trim().length > 0)
  const ref = useRef<HTMLTextAreaElement>(null)
  const links = useLinkSuggest(itemId)
  const pendingCaret = useRef<number | null>(null)

  // Runs right after React puts the new text in the textarea, before you can type again,
  // so the cursor lands just after the inserted link (not at the end of the text).
  useLayoutEffect(() => {
    const el = ref.current
    if (el && pendingCaret.current !== null) {
      el.setSelectionRange(pendingCaret.current, pendingCaret.current)
      pendingCaret.current = null
    }
  }, [value])

  function pick(title: string) {
    const el = ref.current!
    const next = links.apply(el.value, el.selectionStart, title)
    pendingCaret.current = next.caret
    onChange(next.value)
  }

  return (
    <section>
      <div className="mb-2 flex items-center gap-1">
        {(['Write', 'Preview'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setPreview(tab === 'Preview')}
            className={`min-h-11 rounded-xl px-4 text-sm ${preview === (tab === 'Preview') ? 'bg-surface-2' : 'text-muted'}`}
          >
            {tab}
          </button>
        ))}
        <span className="ml-auto text-xs text-muted">Type [[ to link</span>
      </div>
      {preview ? (
        <div onClick={() => setPreview(false)} className="min-h-40 rounded-xl border border-line p-3">
          {value.trim() ? <MarkdownView text={value} /> : <p className="text-muted">Nothing written yet. Tap to write.</p>}
        </div>
      ) : (
        <textarea
          ref={ref}
          autoFocus={value.trim().length > 0} // only when you tapped the preview to edit
          value={value}
          onChange={(e) => {
            onChange(e.target.value)
            links.check(e.target)
          }}
          onSelect={(e) => links.check(e.currentTarget)}
          onBlur={() => setTimeout(links.close, 150)}
          placeholder="Notes… (supports **bold**, - lists, # headings, [[links]])"
          className="field min-h-48 [field-sizing:content]"
        />
      )}

      {/* Link suggestions sit just above the keyboard */}
      {!preview && links.query !== null && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
          <p className="px-1 pb-1 text-xs text-muted">Link to…</p>
          <div className="flex gap-2 overflow-x-auto">
            {links.suggestions.length === 0 && (
              <span className="px-1 py-2 text-sm text-muted">No match — finish with ]] to link a new title</span>
            )}
            {links.suggestions.map((t) => (
              <button
                key={t}
                // keep the keyboard open while tapping
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => pick(t)}
                className="min-h-11 shrink-0 rounded-full border border-line bg-surface-2 px-4 text-sm"
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}

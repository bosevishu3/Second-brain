import { useState } from 'react'
import Markdown from 'react-markdown'

/** Markdown notes: type in "Write", see it formatted in "Preview". */
export default function BodyEditor({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [preview, setPreview] = useState(false)
  return (
    <section>
      <div className="mb-2 flex gap-1">
        {(['Write', 'Preview'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setPreview(tab === 'Preview')}
            className={`min-h-11 rounded-xl px-4 text-sm ${preview === (tab === 'Preview') ? 'bg-surface-2' : 'text-muted'}`}
          >
            {tab}
          </button>
        ))}
      </div>
      {preview ? (
        <div className="markdown min-h-40 rounded-xl border border-line p-3">
          {value.trim() ? <Markdown>{value}</Markdown> : <p className="text-muted">Nothing written yet.</p>}
        </div>
      ) : (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Notes… (supports **bold**, - lists, # headings)"
          className="field min-h-48 [field-sizing:content]"
        />
      )}
    </section>
  )
}

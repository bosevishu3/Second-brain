import type { ReactNode } from 'react'
import { RATED_TYPES, STATUS_OPTIONS } from '../db/meta'
import type { Filters, SortBy } from '../lib/filterItems'
import { useAllTags } from '../lib/useAllTags'

/** Drop-downs for tag, status, rating and sort order. */
export default function FilterPanel({ filters: f, onChange }: { filters: Filters; onChange: (c: Partial<Filters>) => void }) {
  const tags = useAllTags()
  const statuses = f.type ? STATUS_OPTIONS[f.type] : undefined
  const showRating = !f.type || RATED_TYPES.includes(f.type)

  return (
    <div className="grid grid-cols-2 gap-2 rounded-2xl border border-line bg-surface p-3">
      <Select label="Tag" value={f.tag ?? ''} onChange={(v) => onChange({ tag: v || null })}>
        <option value="">Any tag</option>
        {tags.map((t) => (
          <option key={t} value={t}>
            #{t}
          </option>
        ))}
      </Select>

      {statuses ? (
        <Select label="Status" value={f.status ?? ''} onChange={(v) => onChange({ status: v || null })}>
          <option value="">Any status</option>
          {statuses.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </Select>
      ) : (
        <div className="self-end pb-3 text-xs text-muted">{f.type ? 'No status for this type' : 'Pick a type to filter by status'}</div>
      )}

      {showRating && (
        <Select label="Rating" value={String(f.minRating)} onChange={(v) => onChange({ minRating: Number(v) })}>
          <option value="0">Any rating</option>
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={n}>
              {'★'.repeat(n)}
              {n < 5 ? ' & up' : ' only'}
            </option>
          ))}
        </Select>
      )}

      <Select label="Sort by" value={f.sort} onChange={(v) => onChange({ sort: v as SortBy })}>
        <option value="updated">Recently changed</option>
        <option value="created">Newest first</option>
        <option value="rating">Highest rated</option>
      </Select>

      <label className="col-span-2 flex min-h-11 items-center gap-3">
        <input type="checkbox" checked={f.archived} onChange={(e) => onChange({ archived: e.target.checked })} className="h-5 w-5 accent-[var(--accent)]" />
        Show archived items instead
      </label>
    </div>
  )
}

function Select({ label, value, onChange, children }: { label: string; value: string; onChange: (v: string) => void; children: ReactNode }) {
  return (
    <label className="block min-w-0">
      <span className="mb-1 block text-xs text-muted">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="field">
        {children}
      </select>
    </label>
  )
}

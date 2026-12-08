import type { ReactNode } from 'react'
import { todayISO } from '../../lib/format'

/**
 * A label above a form control. Use `group` for rows of buttons: a <label>
 * would make tapping the label text press the first button.
 */
export default function Field({ label, group = false, children }: { label: string; group?: boolean; children: ReactNode }) {
  const Tag = group ? 'div' : 'label'
  return (
    <Tag className="block" role={group ? 'group' : undefined} aria-label={group ? label : undefined}>
      <span className="mb-1 block text-sm text-muted">{label}</span>
      {children}
    </Tag>
  )
}

/** A row of buttons where exactly one is selected (like radio buttons, but big). */
export function Segmented<T extends string | number>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[]
  value: T | undefined
  onChange: (v: T | undefined) => void
}) {
  return (
    <div className="flex gap-1 rounded-xl bg-surface-2 p-1">
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          // tapping the selected option again clears it
          onClick={() => onChange(o.value === value ? undefined : o.value)}
          className={`min-h-10 flex-1 rounded-lg text-sm ${o.value === value ? 'bg-accent text-accent-fg' : ''}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

/** The bordered box that holds a type's fields. */
export function Card({ children }: { children: ReactNode }) {
  return <div className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-3">{children}</div>
}

/** A date picker with a "Today" shortcut. Empty = no date. */
export function DateInput({
  value,
  onChange,
  withToday = true,
}: {
  value: string | undefined
  onChange: (v: string | undefined) => void
  withToday?: boolean
}) {
  return (
    <div className="flex gap-2">
      <input type="date" value={value ?? ''} onChange={(e) => onChange(e.target.value || undefined)} className="field" />
      {withToday && (
        <button type="button" onClick={() => onChange(todayISO())} className="min-h-11 shrink-0 rounded-xl bg-surface-2 px-3 text-sm">
          Today
        </button>
      )}
    </div>
  )
}

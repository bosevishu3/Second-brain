import type { ReactNode } from 'react'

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

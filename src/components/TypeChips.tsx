import { ITEM_TYPES, type ItemType } from '../db/types'

/** A row of pill buttons to pick an item type. `null` value = "All" (if allowAll). */
export default function TypeChips<T extends ItemType | null>({
  value,
  onChange,
  allowAll = false,
  wrap = false,
}: {
  value: T
  onChange: (t: T) => void
  allowAll?: boolean
  /** wrap onto several lines instead of scrolling sideways */
  wrap?: boolean
}) {
  const options: { type: ItemType | null; label: string }[] = [
    ...(allowAll ? [{ type: null, label: 'All' }] : []),
    ...ITEM_TYPES.map((t) => ({ type: t.type, label: `${t.icon} ${t.label}` })),
  ]
  return (
    <div className={`-mx-1 flex gap-2 px-1 pb-1 ${wrap ? 'flex-wrap' : 'overflow-x-auto'}`}>
      {options.map((o) => (
        <button
          key={o.label}
          onClick={() => onChange(o.type as T)}
          className={`min-h-11 shrink-0 rounded-full border px-4 text-sm ${
            value === o.type
              ? 'border-accent bg-accent text-accent-fg'
              : 'border-line bg-surface-2 text-fg'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

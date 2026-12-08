import { useLiveQuery } from 'dexie-react-hooks'
import { Link } from 'react-router-dom'
import { db } from '../../db/db'
import Field from './Field'

/** Lets a Task belong to a Plan (stored as the task's projectId). */
export default function PlanPicker({ value, onChange }: { value?: string; onChange: (id: string | undefined) => void }) {
  const plans = useLiveQuery(() => db.items.where('type').equals('plan').toArray(), []) ?? []
  // hide archived plans, unless it's the one already chosen
  const choices = plans.filter((p) => !p.archived || p.id === value).sort((a, b) => a.title.localeCompare(b.title))

  return (
    <Field label="Part of plan" group>
      <div className="flex gap-2">
        <select value={value ?? ''} onChange={(e) => onChange(e.target.value || undefined)} className="field" aria-label="Plan">
          <option value="">No plan</option>
          {choices.map((p) => (
            <option key={p.id} value={p.id}>
              🎯 {p.title || 'Untitled plan'}
            </option>
          ))}
        </select>
        {value && (
          <Link to={`/item/${value}`} className="grid min-h-11 shrink-0 place-items-center rounded-xl bg-surface-2 px-3 text-sm">
            Open
          </Link>
        )}
      </div>
    </Field>
  )
}

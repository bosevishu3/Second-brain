import type { Item, Priority, TaskItem } from '../../db/types'
import { todayISO } from '../../lib/format'
import Field, { Segmented } from './Field'

export default function TaskFields({ item, update }: { item: TaskItem; update: (c: Partial<Item>) => void }) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-3">
      <label className="flex min-h-11 items-center gap-3">
        <input
          type="checkbox"
          checked={item.done}
          onChange={(e) => update({ done: e.target.checked })}
          className="h-6 w-6 accent-[var(--accent)]"
        />
        <span>{item.done ? 'Done' : 'Not done yet'}</span>
      </label>
      <Field label="Due date" group>
        <div className="flex gap-2">
          <input
            type="date"
            value={item.due ?? ''}
            onChange={(e) => update({ due: e.target.value || undefined })}
            className="field"
          />
          <button type="button" onClick={() => update({ due: todayISO() })} className="min-h-11 shrink-0 rounded-xl bg-surface-2 px-3 text-sm">
            Today
          </button>
        </div>
      </Field>
      <Field label="Priority" group>
        <Segmented<Priority>
          value={item.priority}
          onChange={(v) => update({ priority: v ?? 'med' })}
          options={[
            { value: 'low', label: 'Low' },
            { value: 'med', label: 'Medium' },
            { value: 'high', label: 'High' },
          ]}
        />
      </Field>
    </div>
  )
}

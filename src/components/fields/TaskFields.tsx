import type { Item, Priority, TaskItem } from '../../db/types'
import Field, { Card, DateInput, Segmented } from './Field'
import PlanPicker from './PlanPicker'

export default function TaskFields({ item, update }: { item: TaskItem; update: (c: Partial<Item>) => void }) {
  return (
    <Card>
      <label className="flex min-h-11 items-center gap-3">
        <input
          type="checkbox"
          checked={item.done}
          onChange={(e) => update({ done: e.target.checked, doneAt: e.target.checked ? Date.now() : undefined })}
          className="h-6 w-6 accent-[var(--accent)]"
        />
        <span>{item.done ? 'Done' : 'Not done yet'}</span>
      </label>
      <Field label="Due date" group>
        <DateInput value={item.due} onChange={(due) => update({ due })} />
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
      <PlanPicker value={item.projectId} onChange={(projectId) => update({ projectId })} />
    </Card>
  )
}

import type { Item, PlanItem } from '../../db/types'
import { STATUS_OPTIONS } from '../../db/meta'
import Field, { Card, DateInput, Segmented } from './Field'
import PlanTasks from '../PlanTasks'

export default function PlanFields({ item, update }: { item: PlanItem; update: (c: Partial<Item>) => void }) {
  return (
    <Card>
      <Field label="Goal">
        <textarea
          value={item.goal}
          onChange={(e) => update({ goal: e.target.value })}
          placeholder="What does success look like?"
          className="field min-h-20 [field-sizing:content]"
        />
      </Field>
      <Field label="Deadline" group>
        <DateInput value={item.deadline} onChange={(deadline) => update({ deadline })} withToday={false} />
      </Field>
      <Field label="Status" group>
        <Segmented
          value={item.status}
          onChange={(s) => update({ status: (s ?? 'idea') as PlanItem['status'] })}
          options={STATUS_OPTIONS.plan!}
        />
      </Field>
      <PlanTasks planId={item.id} />
    </Card>
  )
}

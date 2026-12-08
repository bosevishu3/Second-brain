import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import { tasksOfPlan } from '../db/items'

/** "🎯 Plan name" shown on a task's card. */
export function PlanName({ id }: { id: string }) {
  const plan = useLiveQuery(() => db.items.get(id), [id])
  if (!plan) return null
  return <span>🎯 {plan.title || 'Untitled plan'}</span>
}

/** "2/5 tasks" shown on a plan's card. */
export function PlanProgress({ id }: { id: string }) {
  const tasks = useLiveQuery(() => tasksOfPlan(id), [id])
  if (!tasks?.length) return null
  const done = tasks.filter((t) => t.type === 'task' && t.done).length
  return (
    <span className={done === tasks.length ? 'text-accent' : ''}>
      {done}/{tasks.length} tasks
    </span>
  )
}

import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { addItem, makeItem, tasksOfPlan } from '../db/items'
import type { Item } from '../db/types'
import ItemList from './ItemList'

/** Inside a Plan: its tasks, a progress bar, and a quick "add task" box. */
export default function PlanTasks({ planId }: { planId: string }) {
  const tasks = useLiveQuery(() => tasksOfPlan(planId), [planId])
  const [text, setText] = useState('')
  const done = tasks?.filter((t) => t.type === 'task' && t.done).length ?? 0
  const total = tasks?.length ?? 0

  async function add() {
    const title = text.trim()
    if (!title) return
    // Tasks made here are already "sorted", so they skip the Inbox.
    await addItem({ ...makeItem('task', title), projectId: planId, inbox: false } as Item)
    setText('')
  }

  return (
    <section>
      <div className="mb-2 flex items-center justify-between text-sm">
        <h2 className="font-semibold text-muted">✅ Tasks</h2>
        {total > 0 && (
          <span className="text-muted">
            {done}/{total} done
          </span>
        )}
      </div>
      {total > 0 && (
        <div className="mb-3 h-2 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuenow={done} aria-valuemax={total}>
          <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${(done / total) * 100}%` }} />
        </div>
      )}
      <ItemList items={tasks} empty={null} />
      <div className="mt-2 flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), void add())}
          enterKeyHint="done"
          placeholder="Add a task to this plan…"
          className="field"
        />
        <button onClick={add} disabled={!text.trim()} className="min-h-11 shrink-0 rounded-xl bg-surface-2 px-4 disabled:opacity-40">
          Add
        </button>
      </div>
    </section>
  )
}

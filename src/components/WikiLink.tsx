import type { ReactNode } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { useNavigate } from 'react-router-dom'
import { db } from '../db/db'
import { addItem, makeItem } from '../db/items'
import { normTitle } from '../lib/links'

/**
 * A [[link]] shown in notes. If an item with that title exists, tapping opens it.
 * If not, it's shown dashed and tapping offers to create it as a Thought.
 */
export default function WikiLink({ title, children }: { title: string; children: ReactNode }) {
  const navigate = useNavigate()
  const n = normTitle(title)
  // null = looked and found nothing; undefined = still looking
  const target = useLiveQuery(async () => (await db.items.filter((i) => normTitle(i.title) === n).first()) ?? null, [n])

  async function open(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation() // don't switch the notes into edit mode
    if (target) return navigate(`/item/${target.id}`)
    if (target === null && confirm(`"${title}" doesn't exist yet. Create it as a Thought?`)) {
      const item = makeItem('thought', title)
      await addItem(item)
      navigate(`/item/${item.id}`)
    }
  }

  return (
    <a
      href="#"
      onClick={open}
      className={`rounded px-0.5 font-medium no-underline ${
        target ? 'bg-accent/15 text-accent' : 'border-b border-dashed border-muted text-muted'
      }`}
    >
      {children}
    </a>
  )
}

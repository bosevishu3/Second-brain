import type { ReactNode } from 'react'
import type { Item } from '../db/types'
import ItemCard from './ItemCard'

export default function ItemList({
  items,
  empty,
  action,
}: {
  items: Item[] | undefined
  empty: ReactNode
  action?: (item: Item) => ReactNode
}) {
  if (!items) return null // still loading
  if (items.length === 0) return <div className="py-16 text-center text-muted">{empty}</div>
  return (
    <ul className="flex flex-col gap-2">
      {items.map((it) => (
        <ItemCard key={it.id} item={it} action={action?.(it)} />
      ))}
    </ul>
  )
}

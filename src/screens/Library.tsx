import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import type { ItemType } from '../db/types'
import ItemList from '../components/ItemList'
import ScreenTitle from '../components/ScreenTitle'
import TypeChips from '../components/TypeChips'

/** All items. Pinned first, then most recently changed. */
export default function Library() {
  const [type, setType] = useState<ItemType | null>(null)
  const [showArchived, setShowArchived] = useState(false)

  const items = useLiveQuery(async () => {
    const all = type
      ? await db.items.where('type').equals(type).toArray()
      : await db.items.toArray()
    return all
      .filter((i) => i.archived === showArchived)
      .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt - a.updatedAt)
  }, [type, showArchived])

  return (
    <>
      <ScreenTitle
        right={
          <button
            onClick={() => setShowArchived((s) => !s)}
            className={`min-h-11 rounded-xl px-3 text-sm ${showArchived ? 'bg-surface-2 text-fg' : 'text-muted'}`}
          >
            {showArchived ? 'Showing archived' : 'Archived'}
          </button>
        }
      >
        Library
      </ScreenTitle>
      <TypeChips value={type} onChange={setType} allowAll />
      <div className="mt-3">
        <ItemList items={items} empty={showArchived ? 'Nothing archived.' : 'Nothing here yet.'} />
      </div>
    </>
  )
}

import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { db } from '../db/db'
import type { Item } from '../db/types'
import ItemEditor from '../components/ItemEditor'

/** Loads the item from the URL (#/item/<id>) then shows the editor. */
export default function ItemPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [item, setItem] = useState<Item | null | undefined>(undefined)

  useEffect(() => {
    void db.items.get(id!).then((it) => setItem(it ?? null))
  }, [id])

  if (item === undefined) return null
  if (item === null) {
    return (
      <div className="py-16 text-center text-muted">
        <p>This item doesn't exist (maybe it was deleted).</p>
        <button onClick={() => navigate('/inbox')} className="mt-4 min-h-11 rounded-xl bg-surface-2 px-4 text-fg">
          Go to Inbox
        </button>
      </div>
    )
  }
  // key = id so the editor resets if you jump to another item
  return <ItemEditor key={item.id} initial={item} />
}

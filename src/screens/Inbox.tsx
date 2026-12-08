import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import { patchItem } from '../db/items'
import ItemList from '../components/ItemList'
import ScreenTitle from '../components/ScreenTitle'

/** Everything captured but not sorted yet. Tap "Sort" to move an item out of the Inbox. */
export default function Inbox() {
  const items = useLiveQuery(async () => {
    const all = await db.items.orderBy('createdAt').reverse().toArray()
    return all.filter((i) => i.inbox && !i.archived)
  })

  return (
    <>
      <ScreenTitle right={items && items.length > 0 && <span className="text-muted">{items.length}</span>}>
        Inbox
      </ScreenTitle>
      <ItemList
        items={items}
        empty={
          <>
            <p className="text-4xl">🌱</p>
            <p className="mt-2">Inbox is empty.</p>
            <p className="text-sm">Tap + to capture anything: a thought, task, place, song, book…</p>
          </>
        }
        action={(item) => (
          <button
            onClick={() => patchItem(item.id, { inbox: false })}
            className="min-h-11 rounded-xl border border-line px-3 text-sm text-muted"
          >
            Sort ✓
          </button>
        )}
      />
    </>
  )
}

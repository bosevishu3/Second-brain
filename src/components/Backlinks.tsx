import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import { patchItem } from '../db/items'
import { linkTitles, normTitle, renameLinks } from '../lib/links'
import ItemList from './ItemList'

/**
 * "Linked from": every other item whose notes contain [[this item's title]].
 * If you renamed this item, offers to fix links that still use the old title.
 */
export default function Backlinks({ id, title }: { id: string; title: string }) {
  // the title when the screen opened (updated after links are fixed)
  const [savedTitle, setSavedTitle] = useState(title)
  const now = normTitle(title)
  const before = normTitle(savedTitle)

  const data = useLiveQuery(async () => {
    const all = await db.items.toArray()
    const linking = (t: string) => (t ? all.filter((i) => i.id !== id && linkTitles(i.body).includes(t)) : [])
    return { current: linking(now), stale: now === before ? [] : linking(before) }
  }, [id, now, before])

  async function fixLinks() {
    if (!data) return
    for (const item of data.stale) await patchItem(item.id, { body: renameLinks(item.body, savedTitle, title) })
    setSavedTitle(title)
  }

  if (!data || (data.current.length === 0 && data.stale.length === 0)) return null
  return (
    <section>
      {data.stale.length > 0 && title.trim() && (
        <div className="mb-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-3 text-sm">
          <p>
            {data.stale.length} note{data.stale.length === 1 ? '' : 's'} still link{data.stale.length === 1 ? 's' : ''} to the old
            title <b>[[{savedTitle.trim()}]]</b>.
          </p>
          <button onClick={fixLinks} className="mt-2 min-h-11 w-full rounded-xl bg-surface-2">
            Update them to [[{title.trim()}]]
          </button>
        </div>
      )}
      {data.current.length > 0 && (
        <>
          <h2 className="mb-2 text-sm font-semibold text-muted">🔗 Linked from ({data.current.length})</h2>
          <ItemList items={data.current} empty={null} />
        </>
      )}
    </section>
  )
}

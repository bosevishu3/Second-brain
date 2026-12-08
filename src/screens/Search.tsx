import { useDeferredValue } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { useSearchParams } from 'react-router-dom'
import { db } from '../db/db'
import ItemList from '../components/ItemList'
import ScreenTitle from '../components/ScreenTitle'
import { searchItems } from '../lib/search'

/** Full-text search over everything. The query is kept in the address (?q=) so "back" keeps it. */
export default function Search() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  // useDeferredValue keeps typing smooth: results update just after each keystroke.
  const deferred = useDeferredValue(q)
  const results = useLiveQuery(async () => searchItems(await db.items.toArray(), deferred), [deferred])

  return (
    <>
      <ScreenTitle>Search</ScreenTitle>
      <div className="relative">
        <input
          type="search"
          autoFocus={!q}
          value={q}
          onChange={(e) => setParams(e.target.value ? { q: e.target.value } : {}, { replace: true })}
          placeholder="Search titles, notes, #tags, dishes, authors…"
          enterKeyHint="search"
          className="field pr-12"
        />
        {q && (
          <button aria-label="Clear search" onClick={() => setParams({}, { replace: true })} className="absolute top-0 right-0 h-11 w-11 text-muted">
            ✕
          </button>
        )}
      </div>
      <div className="mt-3">
        {deferred.trim() ? (
          <>
            <p className="mb-2 text-xs text-muted">{results ? `${results.length} result${results.length === 1 ? '' : 's'}` : ''}</p>
            <ItemList items={results} empty={`Nothing found for “${deferred}”.`} />
          </>
        ) : (
          <p className="py-12 text-center text-sm text-muted">Type to search everything. All words must match, in any field.</p>
        )}
      </div>
    </>
  )
}

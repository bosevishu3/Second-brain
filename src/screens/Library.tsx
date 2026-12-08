import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Link, useSearchParams } from 'react-router-dom'
import { db } from '../db/db'
import type { ItemType } from '../db/types'
import FilterPanel from '../components/FilterPanel'
import ItemList from '../components/ItemList'
import ScreenTitle from '../components/ScreenTitle'
import TypeChips from '../components/TypeChips'
import { filterItems, filtersFromParams, filtersToParams, type Filters } from '../lib/filterItems'

/** All items, with filters. Filters live in the address so "back" keeps them. */
export default function Library() {
  const [params, setParams] = useSearchParams()
  const filters = filtersFromParams(params)
  const [open, setOpen] = useState(false)

  // Build on the *latest* address (prev), so two quick taps can't overwrite each other.
  const change = (c: Partial<Filters>) =>
    setParams((prev) => filtersToParams({ ...filtersFromParams(prev), ...c }), { replace: true })
  // Each type has different statuses, so switching type clears the status filter.
  const setType = (type: ItemType | null) => change({ type, status: null })
  const clearFilters = () => change({ tag: null, status: null, minRating: 0, sort: 'updated', archived: false })

  const items = useLiveQuery(async () => filterItems(await db.items.toArray(), filters), [params.toString()])
  const active = [filters.tag, filters.status, filters.minRating, filters.sort !== 'updated', filters.archived].filter(Boolean).length

  return (
    <>
      <ScreenTitle
        right={
          <div className="flex gap-1">
            <Link to="/map" className="flex min-h-11 items-center rounded-xl px-3 text-sm text-muted">
              🗺️ Map
            </Link>
            <button
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              className={`min-h-11 rounded-xl px-3 text-sm ${open || active ? 'bg-surface-2 text-fg' : 'text-muted'}`}
            >
              ⚙︎ Filters{active ? ` (${active})` : ''}
            </button>
          </div>
        }
      >
        Library
      </ScreenTitle>
      <TypeChips value={filters.type} onChange={setType} allowAll />
      {open && (
        <div className="mt-3">
          <FilterPanel filters={filters} onChange={change} />
        </div>
      )}
      {active > 0 && !open && (
        <button onClick={clearFilters} className="mt-2 min-h-11 text-sm text-accent">
          Clear filters ✕
        </button>
      )}
      <p className="mt-2 text-xs text-muted">{items ? `${items.length} item${items.length === 1 ? '' : 's'}` : ''}{filters.archived ? ' · archived' : ''}</p>
      <div className="mt-2">
        <ItemList items={items} empty={filters.archived ? 'Nothing archived.' : 'Nothing matches.'} />
      </div>
    </>
  )
}

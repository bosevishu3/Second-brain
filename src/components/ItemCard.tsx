import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { patchItem, toggleCheckin } from '../db/items'
import { ITEM_TYPES, type Item } from '../db/types'
import { statusLabel } from '../db/meta'
import { formatDate, plainSnippet, PRICE_LABELS, todayISO } from '../lib/format'
import PhotoThumb from './PhotoThumb'
import Stars from './Stars'
import { PlanName, PlanProgress } from './PlanBits'
import { currentStreak } from '../lib/habits'

/** One row in a list. Tapping it opens the item. `action` adds a button on the right. */
export default function ItemCard({ item, action }: { item: Item; action?: ReactNode }) {
  const icon = ITEM_TYPES.find((t) => t.type === item.type)!.icon
  const done = item.type === 'task' && item.done

  return (
    <li className="flex items-stretch gap-1 rounded-2xl border border-line bg-surface">
      {item.type === 'task' ? (
        <CheckButton
          checked={item.done}
          label={item.done ? 'Mark not done' : 'Mark done'}
          onClick={() => patchItem(item.id, { done: !item.done })}
        />
      ) : item.type === 'habit' ? (
        <CheckButton
          round
          checked={item.checkins.includes(todayISO())}
          label={item.checkins.includes(todayISO()) ? 'Undo for today' : 'Done today'}
          onClick={() => toggleCheckin(item.id, todayISO())}
        />
      ) : (
        <span className="grid w-12 shrink-0 place-items-center text-xl">{icon}</span>
      )}

      <Link to={`/item/${item.id}`} className="flex min-h-16 min-w-0 flex-1 items-center gap-3 py-3 pr-2">
        <div className="min-w-0 flex-1">
          <p className={`truncate font-medium ${done ? 'text-muted line-through' : ''}`}>
            {item.pinned && '📌 '}
            {item.archived && '🗄️ '}
            {item.title || <span className="text-muted">Untitled</span>}
          </p>
          {item.body && <p className="truncate text-sm text-muted">{plainSnippet(item.body)}</p>}
          <Meta item={item} />
        </div>
        {item.type === 'place' && item.photos[0] && (
          <PhotoThumb id={item.photos[0]} className="h-14 w-14 shrink-0 rounded-xl" />
        )}
      </Link>

      {action && <div className="flex items-center pr-2">{action}</div>}
    </li>
  )
}

/** The tick box on the left of tasks (square) and habits (round). */
function CheckButton({ checked, label, onClick, round = false }: { checked: boolean; label: string; onClick: () => void; round?: boolean }) {
  return (
    <button aria-label={label} onClick={onClick} className="grid w-12 shrink-0 place-items-center">
      <span
        className={`grid h-6 w-6 place-items-center border-2 text-sm ${round ? 'rounded-full' : 'rounded-md'} ${
          checked ? 'border-accent bg-accent text-accent-fg' : 'border-muted'
        }`}
      >
        {checked && '✓'}
      </span>
    </button>
  )
}

function Meta({ item }: { item: Item }) {
  const bits: ReactNode[] = []
  if (item.type === 'task') {
    if (item.due) {
      const overdue = !item.done && item.due < todayISO()
      bits.push(<span key="due" className={overdue ? 'text-danger' : ''}>Due {item.due}</span>)
    }
    if (item.priority === 'high') bits.push(<span key="p" className="text-danger">High</span>)
    if (item.projectId) bits.push(<PlanName key="plan" id={item.projectId} />)
  } else if (item.type === 'place') {
    if (item.rating) bits.push(<Stars key="r" value={item.rating} />)
    bits.push(<span key="c" className="capitalize">{item.category}</span>)
    if (item.priceLevel) bits.push(<span key="pr">{PRICE_LABELS[item.priceLevel - 1]}</span>)
  } else if (item.type === 'music' || item.type === 'book') {
    const who = item.type === 'music' ? item.artist : item.author
    if (who) bits.push(<span key="w">{who}</span>)
    bits.push(<span key="s">{statusLabel(item)}</span>)
    if (item.rating) bits.push(<Stars key="r" value={item.rating} />)
  } else if (item.type === 'study') {
    if (item.subject) bits.push(<span key="s">{item.subject}</span>)
    bits.push(<span key="n">{item.flashcards.length} card{item.flashcards.length === 1 ? "" : "s"}</span>)
  } else if (item.type === 'habit') {
    const streak = currentStreak(item.checkins, todayISO())
    bits.push(<span key="st" className={streak ? 'text-amber-400' : ''}>🔥 {streak} day{streak === 1 ? '' : 's'}</span>)
  } else if (item.type === 'plan') {
    bits.push(<span key="s">{statusLabel(item)}</span>)
    if (item.deadline) bits.push(<span key="d">By {item.deadline}</span>)
    bits.push(<PlanProgress key="prog" id={item.id} />)
  }
  bits.push(<span key="d">{formatDate(item.createdAt)}</span>)
  for (const t of item.tags.slice(0, 3)) bits.push(<span key={`t-${t}`} className="text-accent">#{t}</span>)
  if (item.tags.length > 3) bits.push(<span key="t+">+{item.tags.length - 3}</span>)
  return <p className="mt-0.5 flex flex-wrap gap-x-2 text-xs text-muted">{bits}</p>
}

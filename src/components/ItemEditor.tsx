import { useNavigate } from 'react-router-dom'
import { deleteItem, makeItem } from '../db/items'
import { ITEM_TYPES, type Item, type ItemType } from '../db/types'
import { formatDate } from '../lib/format'
import { useAutosave } from '../lib/useAutosave'
import BodyEditor from './BodyEditor'
import TagInput from './TagInput'
import Backlinks from './Backlinks'
import PlaceFields from './fields/PlaceFields'
import TaskFields from './fields/TaskFields'
import MusicFields from './fields/MusicFields'
import BookFields from './fields/BookFields'
import StudyFields from './fields/StudyFields'
import PlanFields from './fields/PlanFields'
import HabitFields from './fields/HabitFields'

export default function ItemEditor({ initial }: { initial: Item }) {
  const navigate = useNavigate()
  const { draft, update, stop, latest, sync } = useAutosave(initial)

  function changeType(type: ItemType) {
    // Keep all existing fields (so switching back loses nothing), add the new type's defaults.
    update({ ...makeItem(type), ...latest.current, type } as Item)
  }

  async function remove() {
    if (!confirm('Delete this item for good? This cannot be undone.')) return
    stop()
    await deleteItem(draft.id)
    navigate(-1)
  }

  return (
    <div className="flex flex-col gap-4">
      <header className="flex items-center gap-1">
        <button onClick={() => navigate(-1)} aria-label="Back" className="h-11 w-11 text-2xl">
          ←
        </button>
        <select
          value={draft.type}
          onChange={(e) => changeType(e.target.value as ItemType)}
          className="min-h-11 rounded-xl bg-surface-2 px-2"
          aria-label="Type"
        >
          {ITEM_TYPES.map((t) => (
            <option key={t.type} value={t.type}>
              {t.icon} {t.label}
            </option>
          ))}
        </select>
        <div className="flex-1" />
        <IconToggle on={draft.pinned} label="Pin" icon="📌" onClick={() => update({ pinned: !draft.pinned })} />
        <IconToggle on={draft.archived} label="Archive" icon="🗄️" onClick={() => update({ archived: !draft.archived })} />
        <button onClick={remove} aria-label="Delete" className="h-11 w-11 text-xl">
          🗑️
        </button>
      </header>

      <input
        value={draft.title}
        onChange={(e) => update({ title: e.target.value })}
        placeholder="Title"
        className="w-full bg-transparent text-2xl font-bold outline-none placeholder:text-muted"
      />
      <TagInput tags={draft.tags} onChange={(tags) => update({ tags })} />

      {draft.type === 'task' && <TaskFields item={draft} update={update} />}
      {draft.type === 'place' && <PlaceFields item={draft} update={update} />}
      {draft.type === 'music' && <MusicFields item={draft} update={update} />}
      {draft.type === 'book' && <BookFields item={draft} update={update} />}
      {draft.type === 'study' && <StudyFields item={draft} update={update} />}
      {draft.type === 'plan' && <PlanFields item={draft} update={update} />}
      {draft.type === 'habit' && (
        // the tick is already saved; just tell the draft without marking it "changed"
        <HabitFields item={draft} onCheckin={(checkins) => sync({ checkins })} />
      )}

      <BodyEditor value={draft.body} onChange={(body) => update({ body })} itemId={draft.id} />

      <Backlinks id={draft.id} title={draft.title} />

      {draft.inbox && (
        <button
          onClick={() => update({ inbox: false })}
          className="min-h-12 rounded-xl border border-line bg-surface-2"
        >
          Sort ✓ (move out of Inbox)
        </button>
      )}

      <p className="text-center text-xs text-muted">
        Created {formatDate(draft.createdAt)} · Saved automatically
        {draft.archived && ' · Archived'}
      </p>
    </div>
  )
}

function IconToggle({ on, label, icon, onClick }: { on: boolean; label: string; icon: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      aria-pressed={on}
      className={`h-11 w-11 rounded-xl text-xl ${on ? 'bg-accent/30' : 'opacity-50'}`}
    >
      {icon}
    </button>
  )
}

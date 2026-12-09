import { Link } from 'react-router-dom'
import { timeAgo } from '../lib/format'
import { useSyncState } from '../sync/status'
import { runSync } from '../sync/sync'

/** One line on Today saying how sync is doing. Tap it to sync now. Hidden when sync is off. */
export default function SyncPill() {
  const s = useSyncState()
  if (s.kind === 'off') return null

  const base = 'mt-1 inline-flex min-h-11 items-center gap-1 rounded-full px-3 text-xs'
  if (s.kind === 'syncing') return <p className={`${base} text-muted`}>☁️ {s.message}</p>
  if (s.kind === 'error') {
    return (
      <Link to="/settings" className={`${base} bg-danger/15 text-danger`}>
        ⚠️ Sync problem — see Settings
      </Link>
    )
  }
  return (
    <button onClick={() => runSync(true)} className={`${base} ${s.kind === 'needs-sign-in' ? 'bg-accent/15 text-accent' : 'text-muted'}`}>
      ☁️ {s.kind === 'needs-sign-in' ? 'Tap to sync' : s.lastSyncAt ? `Synced ${timeAgo(s.lastSyncAt)}` : 'Sync now'}
    </button>
  )
}

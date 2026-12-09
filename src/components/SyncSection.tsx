import { useState } from 'react'
import { timeAgo } from '../lib/format'
import { checkClientId, disconnect, getClientId, isConnected, setClientId } from '../sync/googleAuth'
import { setSyncState, useSyncState } from '../sync/status'
import { connectDrive, runSync } from '../sync/sync'

const SETUP_GUIDE = 'https://github.com/bosevishu3/Second-brain/blob/main/docs/google-drive-sync.md'
const btn = 'min-h-12 w-full rounded-xl border border-line bg-surface-2 px-4 disabled:opacity-50'

/** Settings card: connect / sync now / disconnect Google Drive. */
export default function SyncSection() {
  const s = useSyncState()
  const [clientId, setId] = useState(getClientId)
  const [editingId, setEditingId] = useState(!getClientId())
  const [idProblem, setIdProblem] = useState<string | null>(null)
  const connected = isConnected() && s.kind !== 'off'
  const busy = s.kind === 'syncing'

  function saveClientId() {
    const problem = checkClientId(clientId)
    setIdProblem(problem)
    if (problem) return
    setClientId(clientId)
    setId(getClientId())
    setEditingId(false)
    setSyncState({ kind: 'off' }) // clear any old error from a wrong ID
  }

  function turnOff() {
    if (!confirm('Turn off sync on this phone? Your data stays on the phone and in Google Drive.')) return
    disconnect()
    setSyncState({ kind: 'off' })
  }

  return (
    <section className="rounded-2xl border border-line bg-surface p-4">
      <h2 className="mb-3 font-semibold">☁️ Google Drive sync</h2>
      <p className="mb-3 text-sm text-muted">
        Keeps a copy in a private app folder in <b>your</b> Google Drive and merges changes between your devices. The app
        can't see your other Drive files.
      </p>

      {editingId ? (
        <div className="mb-3">
          <label className="block">
            <span className="mb-1 block text-xs text-muted">Google OAuth client ID</span>
            <input
              value={clientId}
              onChange={(e) => setId(e.target.value)}
              placeholder="1234…apps.googleusercontent.com"
              autoCapitalize="off"
              autoCorrect="off"
              className="field text-sm"
            />
          </label>
          {idProblem && <p className="mt-2 text-sm text-danger">{idProblem}</p>}
          <button onClick={saveClientId} disabled={!clientId.trim()} className={`${btn} mt-2`}>
            Save client ID
          </button>
          <a href={SETUP_GUIDE} target="_blank" rel="noreferrer" className="mt-2 block text-sm text-accent underline">
            How do I get one? (one-time setup)
          </a>
        </div>
      ) : !connected ? (
        <>
          <button onClick={connectDrive} disabled={busy} className={`${btn} border-accent bg-accent font-semibold text-accent-fg`}>
            Connect Google Drive
          </button>
          <p className="mt-2 text-xs break-all text-muted">Client ID: {getClientId()}</p>
          <button onClick={() => setEditingId(true)} className="min-h-11 text-sm text-accent underline">
            Change client ID
          </button>
        </>
      ) : (
        <div className="flex flex-col gap-2">
          <Status />
          <button onClick={() => runSync(true)} disabled={busy} className={btn}>
            {busy ? 'Syncing…' : '🔄 Sync now'}
          </button>
          <button onClick={turnOff} disabled={busy} className="min-h-11 text-sm text-muted underline">
            Turn off sync on this phone
          </button>
        </div>
      )}
      {!connected && s.kind === 'error' && <p className="mt-2 text-sm text-danger">{s.message}</p>}
    </section>
  )
}

function Status() {
  const s = useSyncState()
  const last = 'lastSyncAt' in s && s.lastSyncAt ? `Last synced ${timeAgo(s.lastSyncAt)}` : 'Not synced yet'
  if (s.kind === 'syncing') return <p className="text-sm">⏳ {s.message}</p>
  if (s.kind === 'error')
    return (
      <p className="text-sm text-danger">
        ⚠️ {s.message}
        <span className="block text-muted">{last}</span>
      </p>
    )
  if (s.kind === 'needs-sign-in') return <p className="text-sm">🔑 Google sign-in needs a refresh — tap Sync now. <span className="text-muted">{last}</span></p>
  return <p className="text-sm">✅ {last}</p>
}

import { useEffect, useRef, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import ScreenTitle from '../components/ScreenTitle'
import SyncSection from '../components/SyncSection'
import { downloadBlob, exportZip, readBackup, restoreBackup } from '../lib/backup'
import { formatBytes } from '../lib/format'
import { requestPersistentStorage } from '../lib/persist'
import { applyTheme, getTheme, type Theme } from '../lib/theme'

export default function Settings() {
  return (
    <>
      <ScreenTitle>Settings</ScreenTitle>
      <div className="flex flex-col gap-4">
        <SyncSection />
        <BackupSection />
        <StorageSection />
        <ThemeSection />
      </div>
    </>
  )
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-surface p-4">
      <h2 className="mb-3 font-semibold">{title}</h2>
      {children}
    </section>
  )
}

const btn = 'min-h-12 w-full rounded-xl border border-line bg-surface-2 px-4 disabled:opacity-50'

function BackupSection() {
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)

  async function doExport() {
    setBusy(true)
    setStatus('Preparing backup…')
    try {
      const { blob, filename } = await exportZip()
      downloadBlob(blob, filename)
      setStatus(`Saved ${filename} (${formatBytes(blob.size)}). Check your Downloads.`)
    } catch (e) {
      setStatus(`Export failed: ${(e as Error).message}`)
    }
    setBusy(false)
  }

  async function doImport(file: File | undefined) {
    if (!file) return
    setBusy(true)
    setStatus('Reading backup…')
    try {
      const backup = await readBackup(file)
      const ok = confirm(
        `Restore backup from ${new Date(backup.exportedAt).toLocaleString()}?\n\n` +
          `${backup.items.length} items, ${backup.photos.length} photos.\n\n` +
          'This REPLACES everything currently in the app.',
      )
      if (!ok) {
        setStatus('Import cancelled.')
      } else {
        await restoreBackup(backup)
        setStatus(`Restored ${backup.items.length} items and ${backup.photos.length} photos.`)
      }
    } catch (e) {
      setStatus(`Import failed: ${(e as Error).message}`)
    }
    setBusy(false)
  }

  return (
    <Card title="Backup">
      <p className="mb-3 text-sm text-muted">
        A ZIP of everything (items, photos, XP). Good as an extra safety copy, with or without Drive sync.
      </p>
      <div className="flex flex-col gap-2">
        <button onClick={doExport} disabled={busy} className={btn}>
          ⬇️ Export backup (.zip)
        </button>
        <button onClick={() => fileInput.current?.click()} disabled={busy} className={btn}>
          ⬆️ Import backup…
        </button>
        <input
          ref={fileInput}
          type="file"
          accept=".zip,application/zip"
          hidden
          onChange={(e) => {
            void doImport(e.target.files?.[0])
            e.target.value = ''
          }}
        />
      </div>
      {status && <p className="mt-3 text-sm">{status}</p>}
    </Card>
  )
}

function StorageSection() {
  const counts = useLiveQuery(async () => ({ items: await db.items.count(), photos: await db.photos.count() }))
  const [estimate, setEstimate] = useState<StorageEstimate>()
  const [persisted, setPersisted] = useState<boolean>()

  useEffect(() => {
    void navigator.storage?.estimate?.().then(setEstimate)
    void navigator.storage?.persisted?.().then(setPersisted)
  }, [counts])

  return (
    <Card title="Storage">
      <dl className="grid grid-cols-2 gap-y-1 text-sm">
        <dt className="text-muted">Items</dt>
        <dd>{counts?.items ?? '…'}</dd>
        <dt className="text-muted">Photos</dt>
        <dd>{counts?.photos ?? '…'}</dd>
        <dt className="text-muted">Space used</dt>
        <dd>
          {estimate?.usage !== undefined ? formatBytes(estimate.usage) : '…'}
          {estimate?.quota ? <span className="text-muted"> of {formatBytes(estimate.quota)}</span> : null}
        </dd>
        <dt className="text-muted">Protected</dt>
        <dd>{persisted === undefined ? '…' : persisted ? '✅ Yes' : '⚠️ Not yet'}</dd>
      </dl>
      {persisted === false && (
        <>
          <p className="mt-3 text-sm text-muted">
            "Protected" means Android won't clear your data when space is low. Installing the app
            (Add to Home screen) usually turns this on.
          </p>
          <button
            onClick={() => requestPersistentStorage().then(setPersisted)}
            className={`${btn} mt-2`}
          >
            Ask again
          </button>
        </>
      )}
    </Card>
  )
}

function ThemeSection() {
  const [theme, setTheme] = useState<Theme>(getTheme)
  function choose(t: Theme) {
    applyTheme(t)
    setTheme(t)
  }
  return (
    <Card title="Theme">
      <div className="flex gap-2">
        {(['dark', 'light'] as const).map((t) => (
          <button
            key={t}
            onClick={() => choose(t)}
            className={`min-h-12 flex-1 rounded-xl border capitalize ${
              theme === t ? 'border-accent bg-accent text-accent-fg' : 'border-line bg-surface-2'
            }`}
          >
            {t === 'dark' ? '🌙' : '☀️'} {t}
          </button>
        ))}
      </div>
    </Card>
  )
}

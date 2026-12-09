import { useSyncExternalStore } from 'react'

// A tiny shared "what is sync doing?" value that any screen can show.

export type SyncState =
  | { kind: 'off' } // not connected
  | { kind: 'idle'; lastSyncAt?: number }
  | { kind: 'syncing'; message: string }
  | { kind: 'needs-sign-in'; lastSyncAt?: number } // token expired: one tap on "Sync now" fixes it
  | { kind: 'error'; message: string; lastSyncAt?: number }

const LAST_KEY = 'gdrive-last-sync'
let state: SyncState = { kind: 'off' }
const listeners = new Set<() => void>()

export function getLastSyncAt(): number | undefined {
  return Number(localStorage.getItem(LAST_KEY)) || undefined
}
export function setLastSyncAt(ms: number) {
  localStorage.setItem(LAST_KEY, String(ms))
}

export function setSyncState(next: SyncState) {
  state = next
  listeners.forEach((l) => l())
}

export function useSyncState(): SyncState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => state,
  )
}

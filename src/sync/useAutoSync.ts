import { useEffect } from 'react'
import { cachedToken, isConnected } from './googleAuth'
import { getLastSyncAt, setSyncState } from './status'
import { runSync } from './sync'

const EVERY = 5 * 60_000 // 5 minutes

/**
 * Quietly syncs when the app opens, when you come back to it, when you leave it,
 * and every 5 minutes. Never opens a sign-in window by itself.
 */
export function useAutoSync() {
  useEffect(() => {
    if (isConnected()) {
      setSyncState(cachedToken() ? { kind: 'idle', lastSyncAt: getLastSyncAt() } : { kind: 'needs-sign-in', lastSyncAt: getLastSyncAt() })
    }
    // runSync does nothing while sync is off, so it's safe to always listen (covers connecting later)
    const quiet = () => void runSync(false)
    quiet()
    // leaving the app ('hidden') sends your latest changes; coming back fetches the other device's
    document.addEventListener('visibilitychange', quiet)
    const timer = window.setInterval(quiet, EVERY)
    return () => {
      document.removeEventListener('visibilitychange', quiet)
      window.clearInterval(timer)
    }
  }, [])
}

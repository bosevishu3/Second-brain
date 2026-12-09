// Signing in to Google, using Google's own sign-in library ("Google Identity Services").
// We only ask for the "drive.appdata" permission: a hidden folder in your Drive that
// only this app can see. The app cannot see or touch any of your other Drive files.

const SCOPE = 'https://www.googleapis.com/auth/drive.appdata'
const GIS_URL = 'https://accounts.google.com/gsi/client'
const TOKEN_KEY = 'gdrive-token'
const CONNECTED_KEY = 'gdrive-connected'
const CLIENT_ID_KEY = 'gdrive-client-id'

// Just enough type info about Google's library for TypeScript.
declare global {
  interface Window {
    google?: {
      accounts: {
        oauth2: {
          initTokenClient(config: {
            client_id: string
            scope: string
            callback: (r: { access_token?: string; expires_in?: number; error?: string }) => void
            error_callback?: (e: { type: string; message?: string }) => void
          }): { requestAccessToken(o?: { prompt?: string }): void }
          revoke(token: string, done?: () => void): void
        }
      }
    }
  }
}

/** The Google "OAuth client ID" (not a secret). From the build, or pasted in Settings. */
export function getClientId(): string {
  return localStorage.getItem(CLIENT_ID_KEY) || import.meta.env.VITE_GOOGLE_CLIENT_ID || ''
}
/**
 * Checks a pasted client ID looks right: digits, a dash, letters/digits, then
 * ".apps.googleusercontent.com". Returns a message explaining what's wrong, or null if OK.
 */
export function checkClientId(raw: string): string | null {
  const id = raw.replace(/\s+/g, '') // phones sometimes add spaces or line breaks when pasting
  if (/^GOCSPX-/i.test(id)) return "That's the Client secret. Copy the Client ID instead (it ends in .apps.googleusercontent.com)."
  if (!id.endsWith('.apps.googleusercontent.com')) return 'It should end with .apps.googleusercontent.com. It looks cut off. Use the copy icon next to Client ID.'
  if (!/^\d+-[a-z0-9]+\.apps\.googleusercontent\.com$/i.test(id)) return 'That doesn\'t look like a full client ID. It should start with digits and a dash, e.g. 1234567890-abc….apps.googleusercontent.com'
  return null
}

export function setClientId(id: string) {
  if (id.trim()) localStorage.setItem(CLIENT_ID_KEY, id.replace(/\s+/g, ''))
  else localStorage.removeItem(CLIENT_ID_KEY)
}

/** Has the user turned sync on (signed in at least once)? */
export function isConnected(): boolean {
  return localStorage.getItem(CONNECTED_KEY) === '1'
}

/** The saved token, if it's still good for at least another minute. */
export function cachedToken(): string | null {
  try {
    const t = JSON.parse(localStorage.getItem(TOKEN_KEY) || 'null') as { token: string; expiresAt: number } | null
    return t && t.expiresAt - 60_000 > Date.now() ? t.token : null
  } catch {
    return null
  }
}

/** Forget the saved token (e.g. Google said it's no longer valid). */
export function clearToken() {
  localStorage.removeItem(TOKEN_KEY)
}

let gisLoading: Promise<void> | null = null
function loadGis(): Promise<void> {
  if (window.google?.accounts?.oauth2) return Promise.resolve()
  gisLoading ??= new Promise<void>((resolve, reject) => {
    const s = document.createElement('script')
    s.src = GIS_URL
    s.async = true
    s.onload = () => resolve()
    s.onerror = () => {
      gisLoading = null
      reject(new Error("Couldn't reach Google. Are you online?"))
    }
    document.head.appendChild(s)
  })
  return gisLoading
}

/**
 * Opens Google's sign-in window and returns a fresh token.
 * Must be called from a tap (browsers block pop-ups that aren't).
 */
export async function signIn(): Promise<string> {
  const clientId = getClientId()
  if (!clientId) throw new Error('Add your Google client ID in Settings first.')
  await loadGis()
  return new Promise((resolve, reject) => {
    const client = window.google!.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: SCOPE,
      callback: (r) => {
        if (r.error || !r.access_token) return reject(new Error(`Google sign-in failed: ${r.error ?? 'no token'}`))
        localStorage.setItem(TOKEN_KEY, JSON.stringify({ token: r.access_token, expiresAt: Date.now() + (r.expires_in ?? 3600) * 1000 }))
        localStorage.setItem(CONNECTED_KEY, '1')
        resolve(r.access_token)
      },
      error_callback: (e) => reject(new Error(e.type === 'popup_closed' ? 'Sign-in window was closed. If Google showed an error (like "invalid_client"), check your client ID: tap "Change client ID".' : `Google sign-in failed: ${e.message ?? e.type}`)),
    })
    // First time: show the permission screen. After that: skip it if Google allows.
    client.requestAccessToken({ prompt: isConnected() ? '' : 'consent' })
  })
}

/** Turns sync off on this device. Your data stays on the phone and in Drive. */
export function disconnect() {
  const token = cachedToken()
  if (token) window.google?.accounts.oauth2.revoke(token)
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(CONNECTED_KEY)
}

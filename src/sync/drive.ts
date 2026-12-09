// Talking to Google Drive's web API. Every file lives in the hidden "appDataFolder".

const API = 'https://www.googleapis.com/drive/v3'
const UPLOAD = 'https://www.googleapis.com/upload/drive/v3'

/** Google said our token is expired/invalid: sign in again. */
export class AuthError extends Error {}

async function call(token: string, url: string, init: RequestInit = {}): Promise<Response> {
  const res = await fetch(url, { ...init, headers: { ...init.headers, Authorization: `Bearer ${token}` } })
  if (res.status === 401) throw new AuthError('Google sign-in expired')
  if (!res.ok) throw new Error(`Google Drive error ${res.status}: ${(await res.text()).slice(0, 200)}`)
  return res
}

/** All our files in Drive, as name -> file id. */
export async function listFiles(token: string): Promise<Map<string, string>> {
  const files = new Map<string, string>()
  let pageToken = ''
  do {
    const q = new URLSearchParams({ spaces: 'appDataFolder', fields: 'nextPageToken, files(id, name)', pageSize: '1000' })
    if (pageToken) q.set('pageToken', pageToken)
    const data = (await (await call(token, `${API}/files?${q}`)).json()) as {
      nextPageToken?: string
      files: { id: string; name: string }[]
    }
    for (const f of data.files) files.set(f.name, f.id)
    pageToken = data.nextPageToken ?? ''
  } while (pageToken)
  return files
}

export async function downloadJson<T>(token: string, fileId: string): Promise<T> {
  return (await call(token, `${API}/files/${fileId}?alt=media`)).json() as Promise<T>
}

export async function downloadBlob(token: string, fileId: string): Promise<Blob> {
  return (await call(token, `${API}/files/${fileId}?alt=media`)).blob()
}

/** Creates a new file, or replaces the contents of an existing one. Returns its id. */
export async function uploadFile(token: string, name: string, content: Blob, existingId?: string): Promise<string> {
  if (existingId) {
    await call(token, `${UPLOAD}/files/${existingId}?uploadType=media`, { method: 'PATCH', body: content })
    return existingId
  }
  // A new file needs its name + folder ("metadata") and its contents sent together ("multipart").
  const boundary = 'second-brain-' + Math.random().toString(36).slice(2)
  const metadata = JSON.stringify({ name, parents: ['appDataFolder'] })
  const body = new Blob([
    `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${metadata}\r\n`,
    `--${boundary}\r\nContent-Type: ${content.type || 'application/octet-stream'}\r\n\r\n`,
    content,
    `\r\n--${boundary}--`,
  ])
  const res = await call(token, `${UPLOAD}/files?uploadType=multipart&fields=id`, {
    method: 'POST',
    headers: { 'Content-Type': `multipart/related; boundary=${boundary}` },
    body,
  })
  return ((await res.json()) as { id: string }).id
}

export async function deleteFile(token: string, fileId: string) {
  await call(token, `${API}/files/${fileId}`, { method: 'DELETE' })
}

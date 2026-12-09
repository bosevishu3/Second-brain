export function formatDate(ms: number): string {
  return new Date(ms).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
}

export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`
  if (n < 1024 ** 2) return `${(n / 1024).toFixed(0)} KB`
  if (n < 1024 ** 3) return `${(n / 1024 ** 2).toFixed(1)} MB`
  return `${(n / 1024 ** 3).toFixed(2)} GB`
}

/** A moment (ms) as a 'YYYY-MM-DD' date in local time. */
export function isoDate(ms: number): string {
  const d = new Date(ms)
  const pad = (x: number) => String(x).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** Today's date as 'YYYY-MM-DD' in local time. */
export function todayISO(): string {
  return isoDate(Date.now())
}

export const PRICE_LABELS = ['₹', '₹₹', '₹₹₹', '₹₹₹₹']

/** Rough plain-text version of markdown, for one-line previews in lists. */
export function plainSnippet(md: string): string {
  return md
    .replace(/\[\[([^\]]*)\]\]/g, '$1') // [[Title]] -> Title
    .replace(/[#>*_`~]+/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
}

/** "just now", "5 min ago", "3 h ago", "2 days ago" */
export function timeAgo(ms: number): string {
  const min = Math.round((Date.now() - ms) / 60_000)
  if (min < 1) return 'just now'
  if (min < 60) return `${min} min ago`
  const h = Math.round(min / 60)
  if (h < 24) return `${h} h ago`
  const d = Math.round(h / 24)
  return `${d} day${d === 1 ? '' : 's'} ago`
}

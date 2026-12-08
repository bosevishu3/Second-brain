import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'

/**
 * Autocomplete for [[links]] while typing in a textarea.
 * Call `check(textarea)` after every change / cursor move. While the text just
 * before the cursor looks like "[[something", `suggestions` holds matching titles.
 */
export function useLinkSuggest(excludeId?: string) {
  const [query, setQuery] = useState<string | null>(null)
  const titles = useLiveQuery(async () => {
    const all = await db.items.toArray()
    return all.filter((i) => i.id !== excludeId && i.title.trim()).map((i) => i.title.trim())
  }, [excludeId])

  function check(el: HTMLTextAreaElement) {
    const before = el.value.slice(0, el.selectionStart)
    const m = /\[\[([^[\]\n]*)$/.exec(before)
    setQuery(m ? m[1] : null)
  }

  const q = query?.toLowerCase() ?? ''
  const suggestions =
    query === null || !titles
      ? []
      : [...new Set(titles)]
          .filter((t) => t.toLowerCase().includes(q))
          // titles that start with what you typed come first
          .sort((a, b) => Number(b.toLowerCase().startsWith(q)) - Number(a.toLowerCase().startsWith(q)) || a.localeCompare(b))
          .slice(0, 6)

  /** Puts the chosen title into the text and returns the new text and cursor position. */
  function apply(value: string, caret: number, title: string): { value: string; caret: number } {
    const start = caret - (query?.length ?? 0)
    let after = value.slice(caret)
    if (after.startsWith(']]')) after = after.slice(2) // don't double up the closing brackets
    // add a space after the link so you can keep typing (unless one is already there)
    const inserted = `${title}]]` + (/^\s/.test(after) ? '' : ' ')
    setQuery(null)
    return { value: value.slice(0, start) + inserted + after, caret: start + inserted.length }
  }

  return { query, suggestions, check, apply, close: () => setQuery(null) }
}

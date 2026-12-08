import { useCallback, useEffect, useRef, useState } from 'react'
import { saveItem } from '../db/items'
import type { Item } from '../db/types'

/**
 * Keeps an editable copy ("draft") of an item and saves it to the database
 * half a second after you stop typing, and again when you leave the screen.
 */
export function useAutosave(initial: Item) {
  const [draft, setDraft] = useState(initial)
  const latest = useRef(initial)
  const dirty = useRef(false)
  const disabled = useRef(false) // set after delete so we don't re-create the item
  const timer = useRef<number | undefined>(undefined)

  const flush = useCallback(async () => {
    window.clearTimeout(timer.current)
    if (!dirty.current || disabled.current) return
    dirty.current = false
    await saveItem(latest.current)
  }, [])

  /** Change some fields. `immediate` saves right away (used for photos). */
  const update = useCallback(
    (changes: Partial<Item>, immediate = false) => {
      const next = { ...latest.current, ...changes } as Item
      latest.current = next
      dirty.current = true
      setDraft(next)
      window.clearTimeout(timer.current)
      if (immediate) void flush()
      else timer.current = window.setTimeout(() => void flush(), 500)
    },
    [flush],
  )

  // Save when leaving the screen, or when the phone hides the app.
  useEffect(() => {
    const onHide = () => document.visibilityState === 'hidden' && void flush()
    document.addEventListener('visibilitychange', onHide)
    return () => {
      document.removeEventListener('visibilitychange', onHide)
      void flush()
    }
  }, [flush])

  /** Updates the draft with changes that are ALREADY saved elsewhere (no extra save). */
  const sync = useCallback((changes: Partial<Item>) => {
    const next = { ...latest.current, ...changes } as Item
    latest.current = next
    setDraft(next)
  }, [])

  const stop = useCallback(() => {
    disabled.current = true
    window.clearTimeout(timer.current)
  }, [])

  return { draft, update, stop, latest, sync }
}

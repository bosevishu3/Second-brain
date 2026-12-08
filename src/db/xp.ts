import { db } from './db'
import type { XpEvent } from './types'

/** Gives XP (safe to call twice — the same reward is only counted once). Shows "+N XP". */
export async function award(e: XpEvent) {
  const already = await db.events.get(e.id)
  await db.events.put(e)
  if (!already) window.dispatchEvent(new CustomEvent('xp', { detail: e.xp }))
}

/** Takes a reward back (e.g. you un-ticked a task). */
export async function unaward(id: string) {
  await db.events.delete(id)
}

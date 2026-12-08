import { useEffect, useState } from 'react'

/** The little "+10 XP" bubble that pops up when you earn XP. */
export default function XpToast() {
  const [toast, setToast] = useState<{ xp: number; key: number } | null>(null)

  useEffect(() => {
    let timer: number
    const onXp = (e: Event) => {
      const xp = (e as CustomEvent<number>).detail
      // quick rewards in a row add up into one bubble
      setToast((t) => ({ xp: (t?.xp ?? 0) + xp, key: Date.now() }))
      window.clearTimeout(timer)
      timer = window.setTimeout(() => setToast(null), 1600)
    }
    window.addEventListener('xp', onXp)
    return () => window.removeEventListener('xp', onXp)
  }, [])

  if (!toast) return null
  return (
    <div
      key={toast.key}
      role="status"
      className="pointer-events-none fixed inset-x-0 top-[max(1rem,env(safe-area-inset-top))] z-[60] flex justify-center"
    >
      <span className="rounded-full bg-accent px-4 py-2 font-semibold text-accent-fg shadow-lg">+{toast.xp} XP ⭐</span>
    </div>
  )
}

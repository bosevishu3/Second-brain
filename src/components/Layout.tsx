import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import BottomNav from './BottomNav'
import QuickCapture from './QuickCapture'

/** The frame around every screen: content, floating + button, bottom tabs. */
export default function Layout() {
  const [capturing, setCapturing] = useState(false)
  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col">
      <main className="flex-1 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-36">
        <Outlet />
      </main>

      <button
        aria-label="Quick capture"
        onClick={() => setCapturing(true)}
        className="fixed right-5 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-20 grid h-16 w-16 place-items-center rounded-full bg-accent text-4xl leading-none text-accent-fg shadow-lg shadow-black/40 active:scale-95"
      >
        +
      </button>

      <BottomNav />
      {capturing && <QuickCapture onClose={() => setCapturing(false)} />}
    </div>
  )
}

import { useLiveQuery } from 'dexie-react-hooks'
import { NavLink } from 'react-router-dom'
import { db } from '../db/db'

const TABS = [
  { to: '/', label: 'Today', icon: '☀️' },
  { to: '/inbox', label: 'Inbox', icon: '📥' },
  { to: '/library', label: 'Library', icon: '📚' },
  { to: '/search', label: 'Search', icon: '🔍' },
  { to: '/settings', label: 'Settings', icon: '⚙️' },
]

export default function BottomNav() {
  // little number on the Inbox tab: how many items still need sorting
  const inboxCount = useLiveQuery(() => db.items.filter((i) => i.inbox && !i.archived).count()) ?? 0
  return (
    <nav className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
      <ul className="mx-auto flex max-w-xl">
        {TABS.map((t) => (
          <li key={t.to} className="flex-1">
            <NavLink
              to={t.to}
              end={t.to === '/'}
              className={({ isActive }) =>
                `flex min-h-16 flex-col items-center justify-center gap-0.5 text-xs ${
                  isActive ? 'text-accent' : 'text-muted'
                }`
              }
            >
              <span className="relative text-xl">
                {t.icon}
                {t.to === '/inbox' && inboxCount > 0 && (
                  <span className="absolute -top-1 -right-3 min-w-5 rounded-full bg-accent px-1 text-center text-[10px] leading-5 text-accent-fg">
                    {inboxCount > 99 ? '99+' : inboxCount}
                  </span>
                )}
              </span>
              {t.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

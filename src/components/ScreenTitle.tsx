import type { ReactNode } from 'react'

export default function ScreenTitle({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <header className="mb-4 flex min-h-12 items-center justify-between gap-2">
      <h1 className="text-2xl font-bold">{children}</h1>
      {right}
    </header>
  )
}

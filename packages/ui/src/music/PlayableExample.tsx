import type { ReactNode } from 'react'

export function PlayableExample({ play, children }: { play: ReactNode; children: ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <div className="min-w-0 flex-1 lg:flex-initial">{children}</div>
      {play}
    </div>
  )
}

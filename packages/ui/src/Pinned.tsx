import type { ReactNode } from 'react'
import { cn } from './lib/cn'
import { SLOT_HOOK } from './lib/dom-hooks'

export function Pinned({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      {...SLOT_HOOK.on('pinned')}
      className={cn(
        'sticky top-screen-bar z-dock -mx-gutter bg-background px-gutter pb-3',
        className,
      )}
    >
      {children}
    </div>
  )
}

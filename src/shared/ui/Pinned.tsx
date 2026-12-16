import type { ReactNode } from 'react'
import { cn, SLOT_HOOK } from '@/shared/lib'

export function Pinned({
  children,
  bleed = false,
  className,
}: {
  children: ReactNode
  bleed?: boolean
  className?: string
}) {
  return (
    <div
      {...SLOT_HOOK.on('pinned')}
      className={cn(
        'sticky top-screen-bar z-dock -mx-gutter bg-background pt-pinned duration-quick ease-out motion-safe:transition-[top,padding]',
        bleed ? null : 'px-gutter pb-3',
        className,
      )}
    >
      {children}
    </div>
  )
}

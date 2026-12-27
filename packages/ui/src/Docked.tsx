import { useState, type ReactNode } from 'react'
import { cn } from './lib/cn'
import { useRootSize } from './lib/use-root-size'

const PADDING =
  'px-gutter pt-1 pb-2 landscape-phone:pr-gutter-safe landscape-phone:pb-safe-2 lg:pb-safe-4'

const DOCKED = { block: '--docked' }

export function Docked({
  children,
  bleed = false,
  className,
}: {
  children: ReactNode
  bleed?: boolean
  className?: string
}) {
  const [docked, setDocked] = useState<HTMLDivElement | null>(null)
  useRootSize(docked, DOCKED)
  return (
    <div
      ref={setDocked}
      data-slot="docked"
      className={cn(
        "fixed inset-x-0 bottom-over-floating z-dock bg-background print:hidden after:absolute after:inset-x-0 after:top-full after:h-[calc(var(--nav-bar)+var(--floating-foot))] after:bg-background after:content-[''] lg:right-side-panel lg:left-sidebar lg:group-data-[sidebar=collapsed]/main:left-sidebar-collapsed lg:group-data-[sidebar=focus]/main:left-0",
        bleed ? null : cn('border-t border-border', PADDING),
        className,
      )}
    >
      {children}
    </div>
  )
}

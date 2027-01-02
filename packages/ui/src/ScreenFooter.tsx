import { useState, type ReactNode } from 'react'
import { cn } from './lib/cn'
import { useEmbeddedPage } from './lib/embedded-page'
import { useRootSize } from './lib/use-root-size'
import { sizedBy } from './panel-size'

const PADDING =
  'px-gutter pt-1 pb-2 landscape-phone:pr-gutter-safe landscape-phone:pb-safe-2 lg:pb-safe-4'

const FOOTER = { block: '--screen-footer' }

export function ScreenFooter({
  children,
  bleed = false,
  className,
}: {
  children: ReactNode
  bleed?: boolean
  className?: string
}) {
  const [footer, setFooter] = useState<HTMLDivElement | null>(null)
  const embedded = useEmbeddedPage()
  useRootSize(footer, FOOTER)
  const inside = bleed ? null : cn('border-t border-border', PADDING)
  if (embedded) return <div className={cn('bg-background', inside, className)}>{children}</div>
  return (
    <div
      ref={setFooter}
      data-slot="screen-footer"
      {...sizedBy('sidebar', 'side')}
      className={cn(
        "fixed inset-x-0 bottom-over-page-toolbar z-dock bg-background print:hidden after:absolute after:inset-x-0 after:top-full after:h-[calc(var(--nav-bar)+var(--page-toolbar-foot))] after:bg-background after:content-[''] lg:right-side-panel lg:left-sidebar lg:group-data-[sidebar=collapsed]/main:left-sidebar-collapsed lg:group-data-[sidebar=focus]/main:left-0",
        inside,
        className,
      )}
    >
      {children}
    </div>
  )
}

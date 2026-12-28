import { ExitFocus } from './ScreenHeader'
import { usePageHeading } from './use-page-heading'
import type { ReactNode } from 'react'
import { cn } from './lib/cn'
import { SLOT_HOOK } from './lib/dom-hooks'

export const PLACE_COLUMN = 'px-[calc(3.5rem-var(--gutter))]'

export function PlaceBar({
  title,
  back,
  count,
  acts,
  search,
  className,
}: {
  title: string
  back?: ReactNode
  count?: string | undefined
  acts?: ReactNode
  search?: ReactNode
  className?: string
}) {
  const heading = usePageHeading<HTMLHeadingElement>(title)
  return (
    <header
      {...SLOT_HOOK.on('screen-bar')}
      className={cn('sticky top-0 z-30 -mt-safe shrink-0 bg-background pt-safe', className)}
    >
      <div className="flex h-14 items-center gap-3">
        <ExitFocus className="me-0 ms-0" />
        {back}
        <h1
          {...heading}
          className="outline-none min-w-0 truncate font-sans text-place leading-tight font-bold tracking-title"
        >
          {title}
        </h1>
        {count ? (
          <span className="shrink-0 text-lg whitespace-nowrap text-muted-foreground tabular-nums">
            {count}
          </span>
        ) : null}
        <span className="flex-1" />
        {search ? <div className="w-80 min-w-52 shrink-[9999]">{search}</div> : null}
        {acts ? <div className="flex shrink-0 items-center gap-2">{acts}</div> : null}
      </div>
    </header>
  )
}

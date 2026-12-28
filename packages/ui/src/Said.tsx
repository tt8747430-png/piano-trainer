import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from './lib/cn'

export function Said({
  icon: Icon,
  title,
  description,
  action,
  primary = false,
  quiet = false,
  pair = false,
  busy = false,
}: {
  icon: LucideIcon
  title: string
  description?: string
  action?: ReactNode
  primary?: boolean
  quiet?: boolean
  pair?: boolean
  busy?: boolean
}) {
  return (
    <div className="flex flex-col items-center gap-2 px-5 py-14 text-center">
      <span className="flex size-18 items-center justify-center rounded-card bg-tint-yellow text-foreground">
        <Icon aria-hidden className={cn('size-6.5', busy && 'motion-safe:animate-spin')} />
      </span>
      <p role="status" className="text-[1.125rem]/natural font-bold text-balance wrap-break-word">
        {title}
      </p>
      {description ? (
        <p className="max-w-85 text-subhead/[1.45] text-pretty text-muted-foreground">
          {description}
        </p>
      ) : null}
      {action ? (
        <div
          className={cn(
            'mt-2 flex max-w-full flex-wrap justify-center gap-3 large-text:*:h-auto large-text:*:min-h-12.5 large-text:*:max-w-full large-text:*:py-2 large-text:*:whitespace-normal',
            pair
              ? ''
              : primary
                ? '*:h-12.5 *:rounded-control *:border-0 *:bg-primary *:px-5 *:font-bold *:text-primary-foreground *:hover:brightness-95'
                : quiet
                  ? '*:h-12 *:rounded-control *:border-0 *:bg-muted *:px-5 *:text-base *:font-bold *:text-foreground *:hover:brightness-95'
                  : '*:min-h-11 *:border-0 *:bg-transparent *:px-2 *:text-base *:font-semibold *:text-link *:shadow-none *:hover:bg-transparent *:hover:underline',
          )}
        >
          {action}
        </div>
      ) : null}
    </div>
  )
}

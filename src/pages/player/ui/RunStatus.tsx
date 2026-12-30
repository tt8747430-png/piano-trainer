import type { ReactNode } from 'react'
import { ProgressBar } from '@piano/ui'
import { cn } from '@piano/ui/lib'

export function RunStatus({
  place,
  where,
  prompt,
  next,
  children,
}: {
  place: { readonly done: number; readonly of: number } | null
  where: string
  prompt?: ReactNode
  next?: ReactNode
  children?: ReactNode
}) {
  return (
    <div className="mx-auto flex w-full max-w-[73.5625rem] shrink-0 flex-col gap-2 pt-1 pb-2">
      <div className="flex min-h-9 items-center gap-4 large-text:flex-wrap large-text:gap-y-0">
        {prompt}
        <div className="ms-auto flex min-w-0 flex-wrap items-center justify-end gap-x-3">
          {place === null ? null : (
            <span
              aria-hidden
              className={cn(
                'text-sm/[normal] text-muted-foreground tabular-nums',
                next && 'max-lg:hidden',
              )}
            >
              {where}
            </span>
          )}
          {next}
        </div>
      </div>
      {place === null ? null : (
        <div className="flex">
          <ProgressBar tone="blue" done={place.done} total={place.of} label={where} said={where} />
        </div>
      )}
      {children}
    </div>
  )
}

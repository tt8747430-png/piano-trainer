import type { ReactNode } from 'react'
import { ProgressBar } from '@/shared/ui'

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
        <div className="ms-auto flex shrink-0 items-center gap-3 large-text:shrink large-text:flex-wrap large-text:justify-end large-text:gap-y-0">
          {place === null ? null : (
            <span aria-hidden className="text-sm/[normal] text-muted-foreground tabular-nums">
              {where}
            </span>
          )}
          {next}
        </div>
      </div>
      {place === null ? null : (
        <div className="flex">
          <ProgressBar
            done={place.done}
            total={place.of}
            label={where}
            said={where}
            className="h-1 min-h-1"
          />
        </div>
      )}
      {children}
    </div>
  )
}

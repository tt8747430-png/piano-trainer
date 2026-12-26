import { cn } from '@/shared/lib'
import type { RowSize } from './Row'
import { Skeleton } from './Skeleton'

const TITLES = ['w-2/5', 'w-1/2', 'w-1/3', 'w-3/7'] as const
const DETAILS = ['w-3/5', 'w-2/5', 'w-1/2', 'w-1/3'] as const

export function LoadingRows({
  label,
  rows = 3,
  size = 'place',
}: {
  label: string
  rows?: number
  size?: RowSize
}) {
  return (
    <div role="status" aria-label={label} className="flex flex-col rows-hairline">
      {Array.from({ length: rows }, (_, row) => (
        <div
          key={row}
          aria-hidden
          className={cn('flex items-center gap-3 px-4', size === 'place' ? 'h-16' : 'h-12')}
        >
          {size === 'place' ? <Skeleton className="size-10 shrink-0 rounded-thumb" /> : null}
          <span className="flex min-w-0 flex-1 flex-col gap-2">
            <Skeleton className={cn('h-3.5 rounded-pill', TITLES[row % TITLES.length])} />
            {size === 'place' ? (
              <Skeleton className={cn('h-3 rounded-pill', DETAILS[row % DETAILS.length])} />
            ) : null}
          </span>
        </div>
      ))}
    </div>
  )
}

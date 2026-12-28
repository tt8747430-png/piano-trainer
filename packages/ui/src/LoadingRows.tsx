import { cn } from './lib/cn'
import { Skeleton } from './Skeleton'

const TITLES = ['w-2/5', 'w-1/2', 'w-1/3', 'w-3/7'] as const
const DETAILS = ['w-3/5', 'w-2/5', 'w-1/2', 'w-1/3'] as const

export function LoadingRows({ label, rows = 3 }: { label: string; rows?: number }) {
  return (
    <div role="status" aria-label={label} className="flex flex-col rows-hairline">
      {Array.from({ length: rows }, (_, row) => (
        <div key={row} aria-hidden className="flex h-16 items-center gap-3 px-4">
          <Skeleton className="size-10 shrink-0 rounded-inner" />
          <span className="flex min-w-0 flex-1 flex-col gap-2">
            <Skeleton className={cn('h-3.5 rounded-full', TITLES[row % TITLES.length])} />
            <Skeleton className={cn('h-3 rounded-full', DETAILS[row % DETAILS.length])} />
          </span>
        </div>
      ))}
    </div>
  )
}

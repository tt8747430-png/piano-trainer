import type { ReactNode } from 'react'
import { cn } from '@/shared/lib'

export function ProgressRing({
  share,
  track = false,
  className,
  children,
}: {
  share: number
  track?: boolean
  className?: string
  children: ReactNode
}) {
  const done = Math.min(Math.max(share, 0), 1)
  return (
    <span className="relative inline-grid place-items-center">
      {children}
      {done > 0 || track ? (
        <svg
          aria-hidden
          viewBox="0 0 40 40"
          className={cn(
            'pointer-events-none absolute -top-1.5 -left-1.5 size-[calc(100%+0.75rem)] -rotate-90',
            className,
          )}
        >
          <circle
            cx="20"
            cy="20"
            r="18.5"
            fill="none"
            strokeWidth="2.5"
            className="stroke-hairline"
          />
          {done > 0 ? (
            <circle
              cx="20"
              cy="20"
              r="18.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray={`${done * 100} 100`}
            />
          ) : null}
        </svg>
      ) : null}
    </span>
  )
}

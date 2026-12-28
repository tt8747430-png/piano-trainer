import type { ReactNode } from 'react'
import { cn } from './lib/cn'
import { Spinner } from './primitives/spinner'

const STATES = {
  idle: 'bg-muted-foreground',
  good: 'bg-success',
  attention: 'bg-warning',
  failed: 'bg-destructive',
} as const

export type DotState = keyof typeof STATES | 'busy'

export function StatusDot({ state, children }: { state: DotState; children?: ReactNode }) {
  const dot = (
    <span aria-hidden className="flex size-4 shrink-0 items-center justify-center">
      {state === 'busy' ? (
        <Spinner className="text-muted-foreground" />
      ) : (
        <span className={cn('size-2.5 shrink-0 rounded-full', STATES[state])} />
      )}
    </span>
  )
  if (children === undefined) return dot
  return (
    <span className="flex min-w-0 items-center gap-2 font-medium">
      {dot}
      {children}
    </span>
  )
}

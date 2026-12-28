import type { ComponentProps } from 'react'
import { cn } from './lib/cn'

export function TileGrid({
  label,
  className,
  ...props
}: Omit<ComponentProps<'div'>, 'role' | 'aria-label'> & { label?: string | undefined }) {
  return (
    <div
      role={label === undefined ? undefined : 'group'}
      aria-label={label}
      {...props}
      className={cn(
        'grid gap-0.5 rounded-control bg-muted p-1 empty:hidden',
        '[&_button]:w-full [&_button]:min-w-0! [&_button]:rounded-inner! [&_button]:focus-visible:-outline-offset-3',
        '[&_button:not(:disabled,[aria-disabled=true],[aria-pressed=true])]:bg-card [&_button:not(:disabled,[aria-disabled=true],[aria-pressed=true]):hover]:bg-muted-strong',
        className,
      )}
    />
  )
}

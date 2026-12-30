import type { ReactNode } from 'react'
import { Button } from '@piano/ui'
import { cn } from '@piano/ui/lib'

export function TapButton({
  onTap,
  reason,
  className,
  children,
}: {
  onTap: () => void
  reason?: string | undefined
  className?: string
  children: ReactNode
}) {
  const tap = () => {
    if (reason === undefined) onTap()
  }
  return (
    <Button
      tone="quiet"
      reason={reason}
      size="large"
      className={cn('min-w-0 touch-manipulation tabular-nums', className)}
      onPointerDown={(event) => {
        if (event.button === 0) tap()
      }}
      onKeyDown={(event) => {
        if (event.repeat || (event.key !== ' ' && event.key !== 'Enter')) return
        event.preventDefault()
        tap()
      }}
    >
      {children}
    </Button>
  )
}

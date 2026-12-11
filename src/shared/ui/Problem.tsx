import type { ReactNode } from 'react'
import { cn } from '@/shared/lib'

export function Problem({
  id,
  className,
  children,
}: {
  id?: string
  className?: string
  children: ReactNode
}) {
  return (
    <p id={id} role="alert" className={cn('text-sm text-pretty text-destructive', className)}>
      {children}
    </p>
  )
}

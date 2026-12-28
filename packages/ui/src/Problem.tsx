import { CircleAlert } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from './lib/cn'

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
    <p
      id={id}
      role="alert"
      className={cn('flex gap-1.5 text-sm text-pretty text-destructive', className)}
    >
      <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
      <span className="min-w-0">{children}</span>
    </p>
  )
}

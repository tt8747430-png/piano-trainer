import { CircleAlert } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from './lib/cn'

export function FieldError({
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
      className={cn('flex gap-2 text-sm text-pretty text-destructive empty:hidden', className)}
    >
      {children ? (
        <>
          <CircleAlert aria-hidden className="mt-1 size-4 shrink-0" />
          <span className="min-w-0">{children}</span>
        </>
      ) : null}
    </p>
  )
}

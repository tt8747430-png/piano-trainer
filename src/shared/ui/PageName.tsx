import type { ReactNode } from 'react'
import { cn } from '@piano/ui/lib'

export function PageName({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p
      aria-hidden
      className={cn(
        'font-display text-place/[1.15] font-semibold tracking-title text-balance wrap-break-word hyphens-long-words large-text:text-[10.5vw]/[1.15] lg:text-[2.25rem]/[1.15]',
        className,
      )}
    >
      {children}
    </p>
  )
}

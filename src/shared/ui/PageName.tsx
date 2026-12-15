import type { ReactNode } from 'react'
import { cn } from '@/shared/lib'

export function PageName({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p
      aria-hidden
      className={cn(
        'font-display text-place/[1.15] font-semibold tracking-title text-balance lg:text-[2.25rem]/[1.15]',
        className,
      )}
    >
      {children}
    </p>
  )
}

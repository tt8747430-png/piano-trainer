import type { ReactNode } from 'react'
import { cn } from '@piano/ui/lib'

export function ProfileList({ children, page = false }: { children: ReactNode; page?: boolean }) {
  return (
    <div
      className={cn(
        'flex flex-col overflow-hidden card [&>*]:rounded-none [&>*+*]:shadow-[inset_0_1px_0_var(--color-hairline)] [&>a]:min-h-15 [&>a]:py-2 [&>a]:pl-3',
        !page && 'lg:[&_[data-slot=row-chevron]]:hidden',
      )}
    >
      {children}
    </div>
  )
}

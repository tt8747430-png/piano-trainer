import type { ReactNode } from 'react'
import { cn } from '@/shared/lib'

export function SettingRows({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div
      className={cn(
        'flex flex-col rows-hairline [&>*]:py-3 [&>*:first-child]:pt-0 [&>*:last-child]:pb-0 [&>[data-slot=switch-row]]:text-base',
        className,
      )}
    >
      {children}
    </div>
  )
}

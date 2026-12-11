import type { ReactNode } from 'react'
import { cn } from '@/shared/lib'
import { SettingsGroup } from './SettingsGroup'

export function DangerGroup({
  footnote,
  className,
  children,
}: {
  footnote?: string
  className?: string
  children: ReactNode
}) {
  return (
    <SettingsGroup danger flush footnote={footnote} className={cn('mt-6', className)}>
      {children}
    </SettingsGroup>
  )
}

import type { ReactNode } from 'react'
import { cn } from '@/shared/lib'
import { ActionRow } from './ActionRow'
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

export function DangerRow(props: Omit<Parameters<typeof ActionRow>[0], 'danger'>) {
  return <ActionRow {...props} danger />
}

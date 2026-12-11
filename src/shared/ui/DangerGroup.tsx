import type { ReactNode } from 'react'
import { cn } from '@/shared/lib'
import { RowButton } from './RowButton'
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

export function DangerRow({
  title,
  onClick,
  disabled = false,
  reason,
}: {
  title: string
  onClick: () => void
  disabled?: boolean
  reason?: string | undefined
}) {
  return (
    <RowButton title={title} onClick={onClick} disabled={disabled} reason={reason} tone="danger" />
  )
}

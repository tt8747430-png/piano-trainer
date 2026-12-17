import type { ReactNode } from 'react'
import { cn } from '@/shared/lib'
import { SettingField } from '@/shared/ui'

const WIDTHS = {
  regular: 'lg:w-90',
  wide: 'lg:w-100',
} as const

export function EndRow({
  label,
  width = 'regular',
  children,
}: {
  label: string
  width?: keyof typeof WIDTHS
  children: ReactNode
}) {
  return (
    <SettingField
      label={label}
      className="lg:flex-row lg:items-center lg:gap-3 lg:py-1 lg:[&>span]:flex-1"
    >
      <div className={cn('w-full flex-none', WIDTHS[width])}>{children}</div>
    </SettingField>
  )
}

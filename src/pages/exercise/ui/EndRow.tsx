import type { ReactNode } from 'react'
import { cn } from '@piano/ui/lib'
import { LabelledControl } from '@piano/ui'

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
    <LabelledControl label={label} layout="beside" className="lg:py-1">
      <div className={cn('w-full flex-none', WIDTHS[width])}>{children}</div>
    </LabelledControl>
  )
}

import type { ReactNode } from 'react'
import { cn } from './lib/cn'
import { FieldLabel } from './FieldLabel'
import { useRowSurface } from './row-surface'

const LAYOUTS = {
  under: 'flex flex-col gap-2',
  beside:
    'flex flex-wrap items-center justify-between gap-x-3 gap-y-2 *:not-first:w-auto *:not-first:max-w-full',
} as const

export function LabelledControl({
  label,
  info,
  layout = 'under',
  setting,
  className,
  children,
}: {
  label: string
  info?: ReactNode
  layout?: keyof typeof LAYOUTS
  setting?: string | undefined
  className?: string
  children: ReactNode
}) {
  const inRows = useRowSurface() !== 'page'
  return (
    <div
      data-slot="labelled-control"
      data-setting={setting}
      className={cn('min-w-0', LAYOUTS[layout], inRows && 'py-3 ps-4 pe-3', className)}
    >
      <FieldLabel look={inRows ? 'row' : 'field'} info={info}>
        {label}
      </FieldLabel>
      {children}
    </div>
  )
}

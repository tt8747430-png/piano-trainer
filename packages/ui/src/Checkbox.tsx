import type { ComponentProps, ReactNode } from 'react'
import { cn } from './lib/cn'
import { Checkbox as Box } from './primitives/checkbox'

export function Checkbox({
  label,
  className,
  ...box
}: Omit<ComponentProps<typeof Box>, 'className'> & { label?: ReactNode; className?: string }) {
  if (label === undefined) return <Box {...box} className={className} />
  return (
    <label className={cn('flex cursor-pointer items-start gap-3 text-sm', className)}>
      <Box {...box} className="mt-0.5" />
      <span>{label}</span>
    </label>
  )
}

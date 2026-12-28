import { Check } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from './lib/cn'
import { Checkbox as Box } from './primitives/checkbox'

interface CheckboxPicture {
  picture: true
  checked: boolean
}

type LiveCheckbox = Omit<ComponentProps<typeof Box>, 'className'> & {
  picture?: never
  label?: ReactNode
  className?: string
}

export function Checkbox(props: CheckboxPicture | LiveCheckbox) {
  if (props.picture)
    return (
      <span
        aria-hidden
        data-slot="checkbox-picture"
        className={cn(
          'grid size-5 shrink-0 place-items-center rounded-inner border-2 transition-colors duration-quick hover:duration-0 ease-out',
          props.checked
            ? 'border-primary bg-primary text-primary-foreground'
            : 'border-input bg-card',
        )}
      >
        {props.checked ? <Check className="size-4" /> : null}
      </span>
    )
  const { label, className, picture: _, ...box } = props
  if (label === undefined) return <Box {...box} className={className} />
  return (
    <label className={cn('flex cursor-pointer items-start gap-3 text-sm', className)}>
      <Box {...box} className="mt-0.5" />
      <span>{label}</span>
    </label>
  )
}

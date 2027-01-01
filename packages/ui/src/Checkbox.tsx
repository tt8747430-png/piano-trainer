import { Check } from 'lucide-react'
import { type ComponentProps, type ReactNode, useId } from 'react'
import { cn } from './lib/cn'
import { WHY_OFF_HOOK } from './lib/dom-hooks'
import { Checkbox as Box } from './primitives/checkbox'

interface CheckboxPicture {
  picture: true
  checked: boolean
}

type LiveCheckbox = Omit<ComponentProps<typeof Box>, 'className'> & {
  picture?: never
  label?: ReactNode
  reason?: string | undefined
  className?: string
}

export function Checkbox(props: CheckboxPicture | LiveCheckbox) {
  if (props.picture)
    return (
      <span
        aria-hidden
        data-slot="checkbox-picture"
        data-base-ui-swipe-ignore=""
        className={cn(
          'grid size-5 shrink-0 place-items-center rounded-inner border-2 transition-colors duration-quick hover:duration-0 ease-out',
          'in-data-slide-row:relative in-data-slide-row:touch-none in-data-slide-row:before:absolute in-data-slide-row:before:-inset-4',
          props.checked
            ? 'border-foreground bg-foreground text-background'
            : 'border-input bg-card',
        )}
      >
        {props.checked ? <Check className="size-4" /> : null}
      </span>
    )
  const { picture: _, ...live } = props
  return <LiveBox {...live} />
}

function LiveBox({ label, className, reason, ...given }: Omit<LiveCheckbox, 'picture'>) {
  const reasonId = useId()
  const box = reason
    ? {
        ...given,
        readOnly: true,
        title: reason,
        'aria-describedby': reasonId,
        'aria-disabled': true,
        ...WHY_OFF_HOOK.on(),
      }
    : given
  const why = reason ? (
    <span id={reasonId} hidden>
      {reason}
    </span>
  ) : null
  const off = reason && 'cursor-not-allowed opacity-50'
  if (label === undefined)
    return (
      <>
        <Box {...box} className={cn(off, className)} />
        {why}
      </>
    )
  return (
    <label className={cn('flex cursor-pointer items-start gap-3 text-sm', className)}>
      <Box {...box} className={cn('mt-0.5', off)} />
      <span>{label}</span>
      {why}
    </label>
  )
}

import type { ComponentProps, Ref } from 'react'
import { cn } from '@/shared/lib'
import { useDisabledReason } from './disabled-reason'
import { OpensMark } from './NavMarks'
import { RowFace, type RowFaceProps } from './RowFace'
import { ROW_CLASS } from './row-class'

export function RowButton({
  onClick,
  disabled = false,
  reason,
  current = false,
  destructive = false,
  opens = false,
  trigger,
  ref,
  ...face
}: RowFaceProps & {
  onClick?: () => void
  disabled?: boolean
  reason?: string | undefined
  current?: boolean
  destructive?: boolean
  opens?: boolean
  trigger?: ComponentProps<'button'>
  ref?: Ref<HTMLButtonElement>
}) {
  const greyed = useDisabledReason(disabled, reason)
  return (
    <button
      ref={ref}
      type="button"
      {...trigger}
      {...(onClick ? { onClick } : {})}
      disabled={disabled}
      {...greyed.props}
      aria-current={current ? 'true' : undefined}
      className={cn(
        ROW_CLASS,
        'w-full text-left disabled:opacity-50 disabled:hover:bg-transparent aria-[current=true]:bg-muted',
        destructive &&
          'text-destructive [&_[data-slot=row-tile]]:bg-destructive/10 [&_[data-slot=row-tile]]:text-destructive',
        trigger?.className,
      )}
    >
      <RowFace {...face} end={opens ? <OpensMark /> : undefined} />
      {greyed.note}
    </button>
  )
}

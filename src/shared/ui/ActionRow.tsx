import { cn } from '@/shared/lib'
import { useDisabledReason } from './disabled-reason'
import { ROW_CLASS } from './row-class'

export function ActionRow({
  title,
  status,
  onClick,
  disabled = false,
  reason,
  danger = false,
}: {
  title: string
  status?: string | undefined
  onClick: () => void
  disabled?: boolean
  reason?: string | undefined
  danger?: boolean
}) {
  const greyed = useDisabledReason(disabled, reason)
  return (
    <button
      type="button"
      data-row="action"
      data-danger={danger ? '' : undefined}
      onClick={onClick}
      disabled={disabled}
      {...greyed.props}
      className={cn(
        ROW_CLASS,
        'w-full text-left disabled:opacity-50 disabled:hover:bg-transparent',
      )}
    >
      <span
        className={cn(
          'min-w-0 flex-1 text-base leading-snug text-pretty',
          danger ? 'text-destructive' : 'text-link',
        )}
      >
        {title}
      </span>
      {status ? (
        <span data-slot="row-value" className="min-w-min text-end text-muted-foreground">
          {status}
        </span>
      ) : null}
      {greyed.note}
    </button>
  )
}

import { Meter } from '@base-ui/react/meter'
import { cn } from '@/shared/lib'

const TONES = {
  learned: 'bg-learned',
  primary: 'bg-primary',
  ink: 'bg-foreground',
  soft: 'bg-muted-foreground',
} as const

export function ProgressBar({
  done,
  total,
  label,
  said,
  tone = 'learned',
  className,
}: {
  done: number
  total: number
  label?: string
  said?: string
  tone?: keyof typeof TONES
  className?: string
}) {
  return (
    <Meter.Root
      value={done}
      max={Math.max(total, 1)}
      aria-label={label}
      aria-hidden={label === undefined ? true : undefined}
      {...(said === undefined ? {} : { getAriaValueText: () => said })}
      render={<span />}
      className={cn('block h-1.5 min-h-1.5 flex-1', className)}
    >
      <Meter.Track
        render={<span />}
        className="block size-full overflow-hidden rounded-pill bg-muted"
      >
        <Meter.Indicator
          render={<span />}
          className={cn('block h-full rounded-pill', TONES[tone])}
        />
      </Meter.Track>
    </Meter.Root>
  )
}

export function ProgressMeter({
  done,
  total,
  count,
  said,
  above = false,
  className,
}: {
  done: number
  total: number
  count: string
  said: string
  above?: boolean
  className?: string
}) {
  return (
    <span
      className={cn(
        'flex text-footnote text-muted-foreground',
        above ? 'flex-col-reverse gap-2' : 'items-center gap-3',
        className,
      )}
    >
      <ProgressBar done={done} total={total} />
      <span aria-hidden>{count}</span>
      <span className="sr-only">{said}</span>
    </span>
  )
}

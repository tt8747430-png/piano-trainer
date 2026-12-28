import { Meter } from '@base-ui/react/meter'
import { cn } from './lib/cn'

const TONES = {
  green: 'bg-success',
  blue: 'bg-chosen-edge',
  ink: 'bg-foreground',
  soft: 'bg-muted-foreground',
} as const

export function ProgressBar({
  done,
  total,
  label,
  said,
  tone = 'green',
  className,
}: {
  done: number
  total: number
  label?: string
  said?: string
  tone?: keyof typeof TONES
  className?: string | undefined
}) {
  return (
    <Meter.Root
      value={done}
      max={Math.max(total, 1)}
      aria-label={label}
      aria-hidden={label === undefined ? true : undefined}
      {...(said === undefined ? {} : { getAriaValueText: () => said })}
      render={<span />}
      className={cn('block h-2 min-h-2 flex-1', className)}
    >
      <Meter.Track
        render={<span />}
        data-slot="progress-track"
        className="block h-2 w-full overflow-hidden rounded-full bg-track"
      >
        <Meter.Indicator
          render={<span />}
          data-slot="progress-fill"
          className={cn('block h-full rounded-full', TONES[tone])}
        />
      </Meter.Track>
    </Meter.Root>
  )
}

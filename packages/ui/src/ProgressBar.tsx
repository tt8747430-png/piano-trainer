import { Meter } from '@base-ui/react/meter'
import { cn } from './lib/cn'

const TONES = {
  learned: 'bg-success',
  primary: 'bg-chosen-edge',
  ink: 'bg-foreground',
  soft: 'bg-muted-foreground',
} as const

interface BarProps {
  done: number
  total: number
  label?: string
  said?: string
  tone?: keyof typeof TONES
  className?: string | undefined
}

export function ProgressBar({
  count,
  countPlace = 'end',
  className,
  ...bar
}: BarProps & { count?: string; countPlace?: 'end' | 'above' }) {
  if (count === undefined) return <Bar {...bar} className={className} />
  return (
    <span
      className={cn(
        'flex text-sm text-muted-foreground',
        countPlace === 'above' ? 'flex-col-reverse gap-2' : 'items-center gap-3',
        className,
      )}
    >
      <Bar
        {...bar}
        said={bar.said ?? count}
        className={countPlace === 'above' ? 'w-full flex-none' : undefined}
      />
      <span aria-hidden>{count}</span>
    </span>
  )
}

function Bar({ done, total, label, said, tone = 'learned', className }: BarProps) {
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
        className="block h-2 w-full overflow-hidden rounded-full bg-track"
      >
        <Meter.Indicator
          render={<span />}
          className={cn('block h-full rounded-full', TONES[tone])}
        />
      </Meter.Track>
    </Meter.Root>
  )
}

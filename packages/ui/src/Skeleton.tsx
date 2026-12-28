import { cn } from './lib/cn'

const SHAPES = {
  round: 'rounded-full',
  tile: 'rounded-inner',
  control: 'rounded-control',
  card: 'rounded-card',
  square: 'rounded-none',
}

export function Skeleton({
  shape = 'round',
  className,
}: {
  shape?: keyof typeof SHAPES
  className?: string
}) {
  return (
    <span aria-hidden className={cn('skeleton block bg-muted-strong', SHAPES[shape], className)} />
  )
}

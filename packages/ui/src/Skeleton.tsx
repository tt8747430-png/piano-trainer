import { cn } from './lib/cn'

export function Skeleton({ className }: { className?: string }) {
  return <span aria-hidden className={cn('shown-late block bg-foreground/8', className)} />
}

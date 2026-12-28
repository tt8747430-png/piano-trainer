import { cn } from './lib/cn'

export function Skeleton({ className }: { className?: string }) {
  return <span aria-hidden className={cn('skeleton block bg-muted-strong', className)} />
}

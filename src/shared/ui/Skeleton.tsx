import { cn } from '@/shared/lib'

export function Skeleton({ className }: { className?: string }) {
  return <span aria-hidden className={cn('shown-late block bg-foreground/8', className)} />
}

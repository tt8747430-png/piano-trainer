import { cn } from '@/shared/lib'

export function Skeleton({ className }: { className?: string }) {
  return <span aria-hidden className={cn('block bg-muted motion-safe:animate-pulse', className)} />
}

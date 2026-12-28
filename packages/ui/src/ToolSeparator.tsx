import { cn } from './lib/cn'

export function ToolSeparator({ className }: { className?: string }) {
  return <span aria-hidden className={cn('mx-1 h-6 w-px shrink-0 bg-border', className)} />
}

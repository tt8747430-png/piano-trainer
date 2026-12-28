import { ChevronRight } from 'lucide-react'
import { cn } from './lib/cn'

export function OpensPageChevron({ className }: { className?: string }) {
  return (
    <ChevronRight
      data-slot="row-chevron"
      aria-hidden
      className={cn(
        'size-5 shrink-0 text-muted-foreground transition-transform duration-quick ease-out group-hover:translate-x-0.5 group-hover:text-foreground group-hover/row:translate-x-0.5 group-hover/row:text-foreground',
        className,
      )}
    />
  )
}

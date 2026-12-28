import { ChevronDown } from 'lucide-react'

export function FoldChevron() {
  return (
    <ChevronDown
      aria-hidden
      strokeWidth={2.2}
      className="size-4.5 shrink-0 text-muted-foreground transition-transform duration-quick ease-out group-data-panel-open/fold:rotate-180 motion-reduce:transition-none"
    />
  )
}

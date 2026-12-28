import { ChevronDown, ChevronUp } from 'lucide-react'

export function FoldChevron({ opens = 'down' }: { opens?: 'down' | 'up' }) {
  const Icon = opens === 'up' ? ChevronUp : ChevronDown
  return (
    <Icon
      aria-hidden
      strokeWidth={2.2}
      className="size-4.5 shrink-0 text-muted-foreground transition-transform duration-quick ease-out in-aria-expanded:rotate-180 motion-reduce:transition-none"
    />
  )
}

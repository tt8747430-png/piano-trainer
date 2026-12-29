import { ChevronDown, ChevronRight, ChevronUp } from 'lucide-react'
import { cn } from './lib/cn'

const FOLDS =
  'size-4.5 transition-transform duration-quick ease-out in-aria-expanded:rotate-180 motion-reduce:transition-none'

const OPENS = {
  page: {
    icon: ChevronRight,
    look: 'size-5 transition-transform duration-quick ease-out group-hover:translate-x-0.5 group-hover:text-foreground group-hover/row:translate-x-0.5 group-hover/row:text-foreground',
  },
  down: { icon: ChevronDown, look: FOLDS },
  up: { icon: ChevronUp, look: FOLDS },
} as const

export function FoldChevron() {
  return (
    <span
      aria-hidden
      className="-me-1.5 grid size-8 shrink-0 place-items-center rounded-control reacts-surface group-hover/fold:reacts-hover group-active/fold:reacts-press"
    >
      <Chevron opens="down" />
    </span>
  )
}

export function Chevron({ opens, className }: { opens: keyof typeof OPENS; className?: string }) {
  const { icon: Icon, look } = OPENS[opens]
  return (
    <Icon
      aria-hidden
      data-slot="chevron"
      strokeWidth={opens === 'page' ? 2 : 2.2}
      className={cn('shrink-0 text-muted-foreground', look, className)}
    />
  )
}

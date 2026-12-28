import { PanelLeftOpen, PanelRightOpen } from 'lucide-react'
import { cn } from './lib/cn'

const SIDES = {
  left: { icon: PanelLeftOpen, line: 'line-e' },
  right: { icon: PanelRightOpen, line: 'line-s' },
} as const

export function HiddenPanel({
  name,
  tip,
  side,
  onShow,
}: {
  name: string
  tip: string
  side: keyof typeof SIDES
  onShow(): void
}) {
  const { icon: Icon, line } = SIDES[side]
  return (
    <button
      type="button"
      aria-expanded={false}
      title={tip}
      onClick={onShow}
      className={cn(
        'flex w-8 shrink-0 cursor-pointer flex-col items-center gap-2 bg-card py-3 text-muted-foreground transition-colors duration-quick ease-out hover:bg-muted hover:text-foreground hover:duration-0 focus-visible:-outline-offset-3 print:hidden',
        line,
      )}
    >
      <Icon aria-hidden className="size-5 shrink-0" />
      <span className="text-xs font-semibold [writing-mode:vertical-rl]">{name}</span>
    </button>
  )
}

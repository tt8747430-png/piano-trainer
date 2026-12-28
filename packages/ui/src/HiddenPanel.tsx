import { PanelLeftOpen, PanelRightOpen } from 'lucide-react'
import type { ReactNode, Ref } from 'react'
import { cn } from './lib/cn'

const SIDES = {
  left: { icon: PanelLeftOpen, line: 'line-e' },
  right: { icon: PanelRightOpen, line: 'line-s' },
} as const

export function HiddenPanel({
  name,
  tip,
  side,
  ref,
  onShow,
  children,
}: {
  name: string
  tip: string
  side: keyof typeof SIDES
  ref: Ref<HTMLButtonElement>
  onShow(): void
  children?: ReactNode
}) {
  const { icon: Icon, line } = SIDES[side]
  return (
    <div className={cn('relative flex shrink-0 print:hidden', line)}>
      <button
        ref={ref}
        type="button"
        aria-expanded={false}
        title={tip}
        onClick={onShow}
        className="flex w-8 cursor-pointer flex-col items-center gap-2 bg-card py-3 text-muted-foreground reacts hover:text-foreground focus-visible:-outline-offset-3"
      >
        <Icon aria-hidden className="size-5 shrink-0" />
        <span className="text-xs font-semibold [writing-mode:vertical-rl]">{name}</span>
      </button>
      {children}
    </div>
  )
}

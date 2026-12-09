import { ChevronDown, type LucideIcon } from 'lucide-react'
import { useId, type ReactNode } from 'react'
import { cn } from '@/shared/lib'
import type { Fold } from './FoldSection'

export function PanelFold({
  icon: Icon,
  title,
  value,
  fold,
  children,
}: {
  icon?: LucideIcon | undefined
  title: string
  value?: string | undefined
  fold: Fold
  children: ReactNode
}) {
  const bodyId = useId()
  return (
    <section aria-label={title} className="flex shrink-0 flex-col not-first:border-t">
      <h3 className="font-sans text-base font-semibold">
        <button
          type="button"
          aria-expanded={fold.open}
          aria-controls={bodyId}
          onClick={fold.toggle}
          className="flex h-14 w-full cursor-pointer items-center gap-3 text-left"
        >
          {Icon ? (
            <Icon aria-hidden className="size-5 shrink-0 text-muted-foreground" strokeWidth={2} />
          ) : null}
          <span className="min-w-0 flex-1 truncate">{title}</span>
          {value ? (
            <span className="shrink-0 text-sm font-normal whitespace-nowrap text-muted-foreground tabular-nums">
              {value}
            </span>
          ) : null}
          <span aria-hidden className="grid w-8 shrink-0 place-items-center text-muted-foreground">
            <ChevronDown
              className={cn(
                'size-4 transition-transform duration-200 ease-out',
                fold.open ? '' : '-rotate-90',
              )}
              strokeWidth={2}
            />
          </span>
        </button>
      </h3>
      <div id={bodyId} hidden={!fold.open} className="flex flex-col gap-3 pb-6">
        {children}
      </div>
    </section>
  )
}

export function PanelField({ label, children }: { label: string; children: ReactNode }) {
  const id = useId()
  return (
    <div role="group" aria-labelledby={id} className="flex flex-col gap-2">
      <h4 id={id} className="text-[0.8125rem]/4 font-semibold text-muted-foreground">
        {label}
      </h4>
      {children}
    </div>
  )
}

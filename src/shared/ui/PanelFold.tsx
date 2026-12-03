import { ChevronDown, type LucideIcon } from 'lucide-react'
import { useId, type ReactNode } from 'react'
import { cn } from '@/shared/lib'
import type { Fold } from './FoldSection'

/**
 * A section of a rail panel, as Flat's panels fold theirs (the board's `FOLD`; the owner's Flat 26.11
 * Layout and Audio panels): a 56 head of the section's glyph, its name and a chevron at the right,
 * the body under it, a hairline between sections; open unless the learner folded it (`fold`, saved).
 */
export function PanelFold({
  icon: Icon,
  title,
  fold,
  children,
}: {
  icon: LucideIcon
  title: string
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
          <Icon aria-hidden className="size-5 shrink-0 text-muted-foreground" strokeWidth={2} />
          <span className="min-w-0 flex-1 truncate">{title}</span>
          {/* Down while open, right while shut (Apple HIG, Disclosure controls), in a 32 slot. */}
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

/** A choice's name over its control inside a panel's section (the board's `segh`): 13 in soft ink, 8 over it. */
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

import { AlignLeft, Book, Heart, History, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { FoldSection } from '@/shared/ui'
import type { FoldIcon, PatternFold } from '../model/pattern-folds'

const ICONS: Readonly<Record<FoldIcon, LucideIcon>> = {
  recent: History,
  favourites: Heart,
  book: Book,
  list: AlignLeft,
}

export function PatternFoldCard({
  fold,
  open,
  onToggle,
  row,
}: {
  fold: PatternFold
  open: boolean
  onToggle: () => void
  row: (item: PatternFold['parts'][number]['rows'][number]) => ReactNode
}) {
  const Icon = ICONS[fold.icon]
  return (
    <FoldSection
      label={fold.title}
      title={
        <>
          <Icon aria-hidden className="size-4.5 shrink-0 text-muted-foreground" />
          <span className="min-w-0 flex-1 truncate">{fold.title}</span>
          <span className="shrink-0 text-footnote font-normal text-muted-foreground tabular-nums">
            {fold.count}
          </span>
        </>
      }
      open={open}
      onOpen={onToggle}
      className="overflow-hidden rounded-control bg-card"
      headClassName="min-h-12.5 px-4"
    >
      {fold.parts.map((part) => (
        <div key={part.title ?? ''} className="flex flex-col">
          {part.title ? (
            <h3 className="border-t border-hairline bg-card px-3.5 pt-3 pb-1 font-sans text-xs font-semibold tracking-caps text-muted-foreground uppercase">
              {part.title}
            </h3>
          ) : null}
          {part.rows.map(row)}
        </div>
      ))}
    </FoldSection>
  )
}

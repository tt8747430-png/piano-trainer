import { AlignLeft, Book, Heart, History, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Group } from '@piano/ui'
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
    <Group
      tag="h3"
      title={
        <span className="flex min-w-0 items-center gap-2">
          <Icon aria-hidden className="size-5 shrink-0" />
          {fold.title}
        </span>
      }
      count={fold.count}
      fold={{ open, toggle: onToggle }}
    >
      {fold.parts.map((part) => (
        <div key={part.title ?? ''} className="flex flex-col rows-hairline">
          {part.title ? <h4 className="px-4 pt-3 pb-1 section-label">{part.title}</h4> : null}
          {part.rows.map(row)}
        </div>
      ))}
    </Group>
  )
}

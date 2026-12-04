import type { ReactNode } from 'react'
import { FoldSection, type Fold } from './FoldSection'

export function RowGroup({
  title,
  fold,
  info,
  level = 2,
  children,
  footer,
}: {
  title: string
  fold?: Fold | undefined
  info?: ReactNode
  level?: 2 | 3
  children: ReactNode
  footer?: ReactNode
}) {
  return (
    <FoldSection
      title={title}
      fold={fold}
      info={info}
      level={level}
      headingClassName="px-3 font-sans text-sm font-semibold text-muted-foreground"
    >
      <ul className="grid-cards gap-x-2 card p-1.5">{children}</ul>
      {footer}
    </FoldSection>
  )
}

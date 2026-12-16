import { Fragment, type ReactNode } from 'react'
import { PAGE, PAGE_STRETCH, PANORAMA_MARGIN, SLOT_HOOK } from '@/shared/lib'

interface PageBlock {
  readonly key: string
  readonly content: ReactNode
}

export function SheetPage({
  number,
  label,
  filled,
  gap,
  blocks,
  foot,
  across = false,
}: {
  number: number
  label?: string | undefined
  filled: boolean
  gap: number
  blocks: readonly PageBlock[]
  foot?: string | undefined
  across?: boolean
}) {
  return (
    <article
      aria-label={label}
      {...SLOT_HOOK.on('sheet-page')}
      className="relative flex w-max flex-col bg-card text-card-foreground shadow-lg shadow-foreground/10 ring-1 ring-hairline"
      style={
        across
          ? {
              minWidth: PAGE.width,
              padding: `${PANORAMA_MARGIN.top}px ${PANORAMA_MARGIN.side}px ${PANORAMA_MARGIN.bottom}px`,
            }
          : { width: PAGE.width, minHeight: PAGE.height, padding: PAGE.margin }
      }
    >
      {blocks.map((block, index) => (
        <Fragment key={block.key}>
          {index > 0 ? (
            <div
              aria-hidden
              data-slot="page-gap"
              style={{
                flexGrow: filled ? 1 : 0,
                flexShrink: 0,
                flexBasis: gap,
                maxHeight: gap + PAGE_STRETCH,
              }}
            />
          ) : null}
          {block.content}
        </Fragment>
      ))}
      {number > 1 ? (
        <span
          aria-hidden
          className="absolute text-xs text-muted-foreground tabular-nums"
          style={{
            top: PAGE.margin / 2,
            ...(number % 2 === 1 ? { right: PAGE.margin } : { left: PAGE.margin }),
          }}
        >
          {number}
        </span>
      ) : null}
      {foot ? (
        <p className="absolute inset-x-0 bottom-8 m-0 text-center font-display text-[0.6875rem] text-muted-foreground">
          {foot}
        </p>
      ) : null}
    </article>
  )
}

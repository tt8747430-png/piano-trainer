import type { ReactNode } from 'react'
import { PAGE, paginate } from '@/shared/lib'
import type { SheetHeader } from '@/entities/piece'
import {
  endTextHeight,
  hasCredits,
  PageCredits,
  pageHeadRoom,
  SheetEndText,
  SheetPage,
  MovementHeading,
  SheetTitle,
} from '@/shared/ui'
import { laidPages, type LayoutPages, type StyleLayers } from '@/shared/lib/notation'
import type { ScoreSystem } from '../model/score-systems'
import { headerFacts, pageFrames, titledPage } from '../model/page-frames'

export const SYSTEM_GAP = 16

type PageItem =
  | { readonly kind: 'system'; readonly system: ScoreSystem }
  | { readonly kind: 'end'; readonly text: string }

export function SheetPages({
  systems: systems,
  height,
  title,
  credits,
  pages,
  styles = [],
  system: drawSystem,
}: {
  systems: readonly ScoreSystem[]
  height: (system: ScoreSystem) => number
  title: string | { readonly movement: string }
  credits?: SheetHeader | undefined
  pages?: LayoutPages | undefined
  styles?: StyleLayers | undefined
  system: (system: ScoreSystem) => ReactNode
}) {
  const endText = credits?.endText
  const items: readonly PageItem[] = [
    ...systems.map((each) => ({ kind: 'system', system: each }) as const),
    ...(endText ? [{ kind: 'end', text: endText } as const] : []),
  ]
  const dealt = paginate(
    items,
    (item) =>
      (item.kind === 'system'
        ? height(item.system)
        : endTextHeight(item.text, PAGE.width - 2 * PAGE.margin)) + SYSTEM_GAP,
    PAGE.height - 2 * PAGE.margin - pageHeadRoom(credits) - SYSTEM_GAP,
    undefined,
    (item) => item.kind === 'system' && item.system.score.measures[0]?.frameBreak === true,
  )
  const shown = (item: PageItem) =>
    item.kind === 'system' ? drawSystem(item.system) : <SheetEndText text={item.text} />
  const laid = laidPages(dealt, pages)
  const opening = laid.findIndex((page) => page.items.length > 0)
  const facts = headerFacts(typeof title === 'string' ? title : title.movement, credits)
  return laid.map((page, at) => {
    const titled = titledPage(page, at === opening)
    return (
      <SheetPage
        key={page.number}
        number={page.number}
        filled={at < laid.length - 1}
        frames={pageFrames(page, titled, facts, styles)}
        gap={SYSTEM_GAP}
        blocks={page.items.map((item, index) => ({
          key: item.kind === 'system' ? String(item.system.first) : 'end',
          content:
            titled && index === 0 ? (
              <div className="flex flex-col" style={{ gap: SYSTEM_GAP }}>
                <div>
                  {typeof title === 'string' ? (
                    <SheetTitle title={title} place="page" />
                  ) : (
                    <MovementHeading name={title.movement} />
                  )}
                  {hasCredits(credits) ? <PageCredits credits={credits} /> : null}
                </div>
                {shown(item)}
              </div>
            ) : (
              shown(item)
            ),
        }))}
      />
    )
  })
}

import type { ReactNode } from 'react'
import { PAGE, paginate } from '@/shared/lib'
import type { ScoreHeader } from '@/entities/piece'
import {
  endTextHeight,
  hasCredits,
  PageCredits,
  pageHeadRoom,
  SheetEndText,
  SheetPage,
  SheetTitle,
} from '@/shared/ui'
import { laidPages, type LayoutPages, type StyleLayers } from '@/shared/lib/notation'
import type { ScoreLine } from '../model/score-lines'
import { headerFacts, pageFrames, titledPage } from '../model/page-frames'

export const LINE_GAP = 16

type PageItem =
  | { readonly kind: 'line'; readonly line: ScoreLine }
  | { readonly kind: 'end'; readonly text: string }

export function SheetPages({
  lines,
  height,
  title,
  credits,
  pages,
  styles = [],
  line,
}: {
  lines: readonly ScoreLine[]
  height: (line: ScoreLine) => number
  title: string
  credits?: ScoreHeader | undefined
  pages?: LayoutPages | undefined
  styles?: StyleLayers | undefined
  line: (line: ScoreLine) => ReactNode
}) {
  const endText = credits?.endText
  const items: readonly PageItem[] = [
    ...lines.map((each) => ({ kind: 'line', line: each }) as const),
    ...(endText ? [{ kind: 'end', text: endText } as const] : []),
  ]
  const dealt = paginate(
    items,
    (item) =>
      (item.kind === 'line'
        ? height(item.line)
        : endTextHeight(item.text, PAGE.width - 2 * PAGE.margin)) + LINE_GAP,
    PAGE.height - 2 * PAGE.margin - pageHeadRoom(credits) - LINE_GAP,
    undefined,
    (item) => item.kind === 'line' && item.line.score.measures[0]?.frameBreak === true,
  )
  const shown = (item: PageItem) =>
    item.kind === 'line' ? line(item.line) : <SheetEndText text={item.text} />
  const laid = laidPages(dealt, pages)
  const opening = laid.findIndex((page) => page.items.length > 0)
  const facts = headerFacts(title, credits)
  return laid.map((page, at) => {
    const titled = titledPage(page, at === opening)
    return (
      <SheetPage
        key={page.number}
        number={page.number}
        filled={at < laid.length - 1}
        frames={pageFrames(page, titled, facts, styles)}
        gap={LINE_GAP}
        blocks={page.items.map((item, index) => ({
          key: item.kind === 'line' ? String(item.line.first) : 'end',
          content:
            titled && index === 0 ? (
              <div className="flex flex-col" style={{ gap: LINE_GAP }}>
                <div>
                  <SheetTitle title={title} place="page" />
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

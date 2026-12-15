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
import type { ScoreLine } from '../model/score-lines'

export const LINE_GAP = 16

type PageItem =
  | { readonly kind: 'line'; readonly line: ScoreLine }
  | { readonly kind: 'end'; readonly text: string }

export function SheetPages({
  lines,
  height,
  title,
  credits,
  line,
}: {
  lines: readonly ScoreLine[]
  height: (line: ScoreLine) => number
  title: string
  credits?: ScoreHeader | undefined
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
    (item) => item.kind === 'line' && item.line.score.measures[0]?.pageBreak === true,
  )
  const shown = (item: PageItem) =>
    item.kind === 'line' ? line(item.line) : <SheetEndText text={item.text} />
  return dealt.map((page, number) => (
    <SheetPage
      key={number}
      number={number + 1}
      filled={number < dealt.length - 1}
      foot={number === 0 ? credits?.copyright : undefined}
      gap={LINE_GAP}
      blocks={page.map((item, at) => ({
        key: item.kind === 'line' ? String(item.line.first) : 'end',
        content:
          number === 0 && at === 0 ? (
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
  ))
}

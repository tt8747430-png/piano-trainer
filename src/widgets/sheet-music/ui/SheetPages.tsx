import type { ReactNode } from 'react'
import { PAGE, paginate } from '@/shared/lib'
import type { ScoreHeader } from '@/entities/piece'
import { hasCredits, PageCredits, pageHeadRoom, SheetPage, SheetTitle } from '@/shared/ui'
import type { ScoreLine } from '../model/score-lines'

export const LINE_GAP = 16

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
  const dealt = paginate(
    lines,
    (each) => height(each) + LINE_GAP,
    PAGE.height - 2 * PAGE.margin - pageHeadRoom(credits) - LINE_GAP,
    undefined,
    (each) => each.score.measures[0]?.pageBreak === true,
  )
  return dealt.map((page, number) => (
    <SheetPage
      key={number}
      number={number + 1}
      filled={number < dealt.length - 1}
      foot={number === 0 ? credits?.copyright : undefined}
      gap={LINE_GAP}
      blocks={page.map((each, at) => ({
        key: String(each.first),
        content:
          number === 0 && at === 0 ? (
            <div className="flex flex-col" style={{ gap: LINE_GAP }}>
              <div>
                <SheetTitle title={title} place="page" />
                {hasCredits(credits) ? <PageCredits credits={credits} /> : null}
              </div>
              {line(each)}
            </div>
          ) : (
            line(each)
          ),
      }))}
    />
  ))
}

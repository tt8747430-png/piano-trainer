import { PAGE, paginate } from '@piano/ui/lib'
import {
  endTextHeight,
  ScoreCredits,
  pageHeadRoom,
  ScorePaper,
  ScoreTitle,
  type Dividers,
} from '@piano/ui/music'
import type { ReactNode } from 'react'
import type { SheetHeader } from '@/entities/piece'
import { laidPages, type LayoutPages, type StyleLayers } from '@piano/music/notation'
import type { ScoreSystem } from '../model/score-systems'
import { SYSTEM_GAP } from '../model/system-gap'
import { headerFacts, pageFrames, titledPage } from '../model/page-frames'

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
  between = SYSTEM_GAP,
  dividers,
  system: drawSystem,
}: {
  systems: readonly ScoreSystem[]
  height: (system: ScoreSystem) => number
  title: string | { readonly movement: string }
  credits?: SheetHeader | undefined
  pages?: LayoutPages | undefined
  styles?: StyleLayers | undefined
  between?: number
  dividers?: Dividers | undefined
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
        : endTextHeight(item.text, PAGE.width - 2 * PAGE.margin)) + between,
    PAGE.height - 2 * PAGE.margin - pageHeadRoom(credits) - between,
    undefined,
    (item) => item.kind === 'system' && item.system.score.measures[0]?.frameBreak === true,
  )
  const shown = (item: PageItem) =>
    item.kind === 'system' ? drawSystem(item.system) : <ScoreCredits place="end" text={item.text} />
  const laid = laidPages(dealt, pages)
  const opening = laid.findIndex((page) => page.items.length > 0)
  const heading =
    typeof title === 'string'
      ? ({ title, place: 'page' } as const)
      : ({ title: title.movement, place: 'movement' } as const)
  const facts = headerFacts(heading.title, credits)
  return laid.map((page, at) => {
    const titled = titledPage(page, at === opening)
    return (
      <ScorePaper
        key={page.number}
        number={page.number}
        filled={at < laid.length - 1}
        frames={pageFrames(page, titled, facts, styles)}
        gap={between}
        dividers={dividers}
        blocks={page.items.map((item, index) => ({
          key: item.kind === 'system' ? String(item.system.first) : 'end',
          system: item.kind === 'system',
          content:
            titled && index === 0 ? (
              <div className="flex flex-col" style={{ gap: between }}>
                <div>
                  <ScoreTitle {...heading} credits={credits} />
                  <ScoreCredits credits={credits} place="page" />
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

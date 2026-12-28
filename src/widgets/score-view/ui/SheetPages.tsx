import { pageRoom, paginate, type PageFormat } from '@piano/ui/lib'
import {
  endTextHeight,
  pageHeadRoom,
  ScorePaper,
  ScoreText,
  SYSTEM_GAP,
  type Dividers,
  type PrintedPage,
} from '@piano/ui/music'
import type { ReactNode } from 'react'
import type { SheetHeader } from '@/entities/piece'
import { laidPages, type LayoutPages, type StyleLayers } from '@piano/music/notation'
import type { ScoreSystem } from '../model/score-systems'
import { ScoreHead } from './ScoreHead'
import { headerFacts, pageFrames, titledPage } from '../model/page-frames'

type PageItem =
  | { readonly kind: 'system'; readonly system: ScoreSystem }
  | { readonly kind: 'end'; readonly text: string }

export function SheetPages({
  form = 'printed',
  after,
  page,
  systems,
  height,
  title,
  credits,
  pages,
  styles = [],
  between = SYSTEM_GAP,
  dividers,
  system: drawSystem,
}: {
  form?: 'printed' | 'pages'
  after?: ReactNode
  page: PageFormat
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
  const room = pageRoom(page)
  const dealt = paginate(
    items,
    (item) =>
      (item.kind === 'system' ? height(item.system) : endTextHeight(item.text, room.width)) +
      between,
    room.height - pageHeadRoom(credits) - between,
    undefined,
    (item) => item.kind === 'system' && item.system.score.measures[0]?.frameBreak === true,
  )
  const shown = (item: PageItem) =>
    item.kind === 'system' ? drawSystem(item.system) : <ScoreText look="closing" text={item.text} />
  const laid = laidPages(dealt, pages)
  const opening = laid.findIndex((page) => page.items.length > 0)
  const movement = typeof title !== 'string'
  const name = movement ? title.movement : title
  const facts = headerFacts(name, credits)
  const printed = laid.map((dealtPage, at): PrintedPage => {
    const titled = titledPage(dealtPage, at === opening)
    return {
      number: dealtPage.number,
      filled: at < laid.length - 1,
      frames: pageFrames(dealtPage, titled, facts, styles),
      blocks: dealtPage.items.map((item, index) => ({
        key: item.kind === 'system' ? String(item.system.first) : 'end',
        system: item.kind === 'system',
        content:
          titled && index === 0 ? (
            <div className="flex flex-col" style={{ gap: between }}>
              <ScoreHead title={name} movement={movement} credits={credits} place="page" />
              {shown(item)}
            </div>
          ) : (
            shown(item)
          ),
      })),
    }
  })
  return (
    <ScorePaper
      form={form}
      page={page}
      pages={printed}
      gap={between}
      dividers={dividers}
      after={after}
    />
  )
}

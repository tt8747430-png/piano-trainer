import type { Score } from '@piano/music/notation'
import { ScorePaper, ScoreText } from '@piano/ui/music'
import type { ComponentProps, ReactNode } from 'react'
import { fullLayout, pageFormat, type LayoutFormat, type SheetHeader } from '@/entities/piece'
import { SPACE_PX, useScoreLook } from '@piano/ui/score'
import { dealPages } from '../model/deal-pages'
import { systemGap } from '../model/system-gap'

type OnDesk = Omit<
  Extract<ComponentProps<typeof ScorePaper>, { readonly form: 'pages' }>,
  'form' | 'page' | 'pages' | 'gap' | 'dividers'
>

export function SheetPages<System extends { readonly score: Score }>({
  systems,
  keyOf,
  height,
  scale,
  braced,
  title,
  header,
  layout,
  head,
  desk,
  children: drawSystem,
}: {
  systems: readonly System[]
  keyOf: (system: System) => string
  height: (system: System) => number
  scale: number
  braced: boolean
  title: string
  header: SheetHeader | undefined
  layout: LayoutFormat | undefined
  head: ReactNode
  desk?: OnDesk | undefined
  children: (system: System) => ReactNode
}) {
  const page = pageFormat(layout)
  const gap = systemGap(layout) * scale
  const pages = dealPages({
    systems,
    heightOf: height,
    title,
    header,
    page,
    gap,
    pages: layout?.pages,
    styles: useScoreLook().text,
  }).map((dealt) => ({
    ...dealt,
    blocks: dealt.blocks.map(({ titled, system, end }) => ({
      key: system ? keyOf(system) : 'end',
      system: system !== undefined,
      content: (
        <div className="flex flex-col" style={{ gap }}>
          {titled ? head : null}
          {system ? drawSystem(system) : null}
          {end === undefined ? null : <ScoreText look="closing" text={end} />}
        </div>
      ),
    })),
  }))
  const sheets = {
    page,
    pages,
    gap,
    dividers: { sides: fullLayout(layout).systemDividers, space: scale * SPACE_PX, braced },
  }
  return desk ? (
    <ScorePaper form="pages" {...sheets} {...desk} />
  ) : (
    <ScorePaper form="printed" {...sheets} />
  )
}

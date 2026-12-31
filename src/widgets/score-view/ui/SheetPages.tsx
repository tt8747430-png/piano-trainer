import type { Score } from '@piano/music/notation'
import { ScorePaper, ScoreText } from '@piano/ui/music'
import { useCallback, useState, type ComponentProps, type ReactNode } from 'react'
import { fullLayout, pageFormat, type LayoutFormat, type SheetHeader } from '@/entities/piece'
import { DrawnHeight, SPACE_PX, useScoreLook } from '@piano/ui/score'
import { useFramesInHand } from '@/features/edit-score'
import { dealPages, systemRoom } from '../model/deal-pages'
import { systemGap } from '../model/system-gap'

type OnDesk = Omit<
  Extract<ComponentProps<typeof ScorePaper>, { readonly form: 'pages' }>,
  'form' | 'page' | 'pages' | 'gap' | 'dividers'
>

function DrawnSystem({
  at,
  onDrawn,
  children,
}: {
  at: string
  onDrawn: (at: string, height: number) => void
  children: ReactNode
}) {
  return (
    <DrawnHeight value={useCallback((height) => onDrawn(at, height), [at, onDrawn])}>
      {children}
    </DrawnHeight>
  )
}

export function SheetPages<System extends { readonly score: Score }>({
  systems,
  keyOf,
  height,
  row,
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
  row: number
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
  const moveFrame = useFramesInHand((state) => state.move)
  const gap = systemGap(layout) * scale
  const [heights, setHeights] = useState<ReadonlyMap<string, number>>(new Map())
  const onDrawn = useCallback(
    (at: string, drawn: number) =>
      setHeights((was) => (was.get(at) === drawn ? was : new Map(was).set(at, drawn))),
    [],
  )
  const pages = dealPages({
    systems,
    heightOf: (system) => row + (heights.get(keyOf(system)) ?? height(system)),
    title,
    header,
    page,
    gap,
    pages: layout?.pages,
    styles: useScoreLook().text,
    staff: 4 * scale * SPACE_PX,
  }).map((dealt) => ({
    ...dealt,
    blocks: dealt.blocks.map(({ titled, system, end }) => ({
      key: system ? keyOf(system) : 'end',
      system: system !== undefined,
      content: (
        <div className="flex flex-col" style={{ gap }}>
          {titled ? head : null}
          {system ? (
            <div style={{ marginTop: systemRoom(system.score, { gap, space: scale * SPACE_PX }) }}>
              <DrawnSystem at={keyOf(system)} onDrawn={onDrawn}>
                {drawSystem(system)}
              </DrawnSystem>
            </div>
          ) : null}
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
    <ScorePaper form="pages" {...sheets} {...desk} onFrameMoved={moveFrame ?? undefined} />
  ) : (
    <ScorePaper form="printed" {...sheets} />
  )
}

import type { Score, StaffId } from '@piano/music/notation'
import { ScorePaper, ScoreText } from '@piano/ui/music'
import { pageRoom } from '@piano/ui/lib'
import { useCallback, useEffect, useState, type ComponentProps, type ReactNode } from 'react'
import { fullLayout, pageFormat, type LayoutFormat, type SheetHeader } from '@/entities/piece'
import {
  chordList,
  chordNamePx,
  chordsUsed,
  DrawnHeight,
  PrintedChordList,
  SPACE_PX,
  useScoreLook,
} from '@piano/ui/score'
import { useFramesInHand } from '@/features/edit-score'
import { listsChords } from '../model/sheet-measures'
import { dealPages, spaceBefore, type PageFoot } from '../model/deal-pages'
import { systemGap } from '../model/system-gap'

type OnDesk = Omit<
  Extract<ComponentProps<typeof ScorePaper>, { readonly form: 'pages' }>,
  'form' | 'page' | 'pages' | 'gap' | 'dividers'
>

export interface LaidSheets {
  readonly count: number
  readonly foot: PageFoot
}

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
  nameOf,
  height,
  row,
  scale,
  staves,
  title,
  header,
  layout,
  chordSymbols,
  head,
  desk,
  firstPage,
  above,
  onLaid,
  children: drawSystem,
}: {
  systems: readonly System[]
  nameOf: (system: System) => string
  height: (system: System) => number
  row: number
  scale: number
  staves: readonly StaffId[]
  title: string
  header: SheetHeader | undefined
  layout: LayoutFormat | undefined
  chordSymbols: boolean
  head: ReactNode
  desk?: OnDesk | undefined
  firstPage?: number | undefined
  above?: PageFoot | undefined
  onLaid?: ((laid: LaidSheets) => void) | undefined
  children: (system: System, line: number) => ReactNode
}) {
  const page = pageFormat(layout)
  const moveFrame = useFramesInHand((state) => state.move)
  const gap = systemGap(layout) * scale
  const { text, answers } = useScoreLook()
  const room = pageRoom(page)
  const list = chordList(
    listsChords(layout, chordSymbols)
      ? chordsUsed(
          systems.map(({ score }) => score),
          staves[0],
          answers === 'hidden',
        )
      : [],
    { width: room.width, most: room.height / 2, name: chordNamePx(text) },
  )
  const listed = list.chords.length > 0
  const [heights, setHeights] = useState<ReadonlyMap<string, number>>(new Map())
  const onDrawn = useCallback(
    (at: string, drawn: number) =>
      setHeights((was) => (was.get(at) === drawn ? was : new Map(was).set(at, drawn))),
    [],
  )
  const pages = dealPages({
    systems,
    heightOf: (system) => row + (heights.get(nameOf(system)) ?? height(system)),
    title,
    header,
    page,
    gap,
    pages: layout?.pages,
    styles: text,
    staff: 4 * scale * SPACE_PX,
    underTitle: listed ? list.height + gap : 0,
    firstPage,
    above,
  }).map((dealt) => ({
    ...dealt,
    blocks: dealt.blocks.map(({ titled, system, end }) => ({
      key: system ? `line ${systems.indexOf(system)}` : 'end',
      system: system !== undefined,
      content: (
        <div className="flex flex-col" style={{ gap }}>
          {titled ? head : null}
          {titled && listed ? <PrintedChordList list={list} /> : null}
          {system ? (
            <div style={{ marginTop: spaceBefore(system.score, { gap, space: scale * SPACE_PX }) }}>
              <DrawnSystem at={nameOf(system)} onDrawn={onDrawn}>
                {drawSystem(system, systems.indexOf(system))}
              </DrawnSystem>
            </div>
          ) : null}
          {end === undefined ? null : <ScoreText look="closing" text={end} />}
        </div>
      ),
    })),
  }))
  const count = pages.filter((each) => each.under === undefined).length
  const last = pages.at(-1)
  const [lastPage, setLastPage] = useState<HTMLElement | null>(null)
  const foot = last?.under ?? lastPage
  const used = last?.used ?? 0
  useEffect(() => {
    if (foot) onLaid?.({ count, foot: { page: foot, used } })
  }, [count, foot, used, onLaid])
  const sheets = {
    page,
    pages,
    gap,
    dividers: {
      sides: fullLayout(layout).systemDividers,
      space: scale * SPACE_PX,
      braced: staves.length > 1,
    },
  }
  return desk ? (
    <ScorePaper form="pages" {...sheets} {...desk} onFrameMoved={moveFrame ?? undefined} />
  ) : (
    <ScorePaper form="printed" {...sheets} lastPage={setLastPage} />
  )
}

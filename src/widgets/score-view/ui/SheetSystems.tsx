import {
  PHONE_PAGE_INSET,
  PHONE_PAGE_MOST,
  ScorePaper,
  ScoreText,
  type PinchedSize,
} from '@piano/ui/music'
import { useRef, useMemo, type ReactNode } from 'react'
import type { Performance } from '@piano/music/arrangement'
import {
  LANDSCAPE_PHONE,
  useMediaQuery,
  pageRoom,
  PRINT_SCALE,
  useElementSize,
  type SheetLayout,
} from '@piano/ui/lib'
import { fullLayout, staffScale, staffGapOf, stretchLastPast, pageFormat } from '@/entities/piece'
import {
  systemLead,
  measureWidths,
  noteSpreads,
  type BarsPerSystem,
  type Score,
  type StaffLabels,
} from '@piano/music/notation'
import { labelRow, labelScale, scoreHeight } from '@piano/ui/score'
import { aroundChords } from '../model/around-chords'
import { FINGERS, LEDGERS, sizesInSight, systemFit, widthScale } from '../model/fit-scale'
import { usePlayedSheet, type PlayheadAt, type SheetMusic } from '../model/played-sheet'
import { scoreSystems, type ScoreSystem } from '../model/score-systems'
import { SheetSystem } from './SheetSystem'
import { ScoreHead } from './ScoreHead'
import { SheetPages } from './SheetPages'

function useSystems({
  score,
  performance,
  scale,
  chordSymbols,
  staffNames,
  room,
  most,
  perSystem,
  spreads,
  leastChord,
}: {
  readonly score: Score
  readonly performance: Performance
  readonly scale: number
  readonly chordSymbols: boolean
  readonly staffNames: StaffLabels
  readonly room: number
  readonly most: number | undefined
  readonly perSystem: BarsPerSystem | undefined
  readonly spreads: readonly number[] | undefined
  readonly leastChord: number
}): readonly ScoreSystem[] {
  const widths = useMemo(
    () => measureWidths(score, scale, chordSymbols, staffNames, spreads, leastChord),
    [score, scale, chordSymbols, staffNames, spreads, leastChord],
  )
  return useMemo(
    () =>
      Number.isFinite(room)
        ? scoreSystems(score, performance, { room, widths, most, perSystem })
        : [],
    [score, performance, room, widths, most, perSystem],
  )
}

export function SheetSystems({
  sheet: { title, credits, layout },
  view,
  at,
  systems: shown,
  noteSize,
  after,
}: {
  sheet: SheetMusic
  view: Exclude<SheetLayout, 'panorama'>
  at: PlayheadAt | undefined
  systems: number | undefined
  noteSize: PinchedSize | undefined
  after: ReactNode
}) {
  const {
    score,
    performance,
    staves,
    labels: staffNames,
    chordSymbols,
    fingers,
    loop,
  } = usePlayedSheet()
  const box = useRef<HTMLElement>(null)
  const { width, height } = useElementSize(box)
  const onSide = useMediaQuery(LANDSCAPE_PHONE)
  const pages = view === 'page'
  const reflowed = view === 'reflow'
  const around = aroundChords(layout, PRINT_SCALE * staffScale(layout), {
    chordSymbols,
    staves: staves.length,
    onPages: pages,
  })
  const labels = labelRow(chordSymbols && performance.chords.length > 0, 1, pages, around.inRow)
  const gap = staffGapOf(layout, chordSymbols) + around.gap
  const seen = reflowed ? width - PHONE_PAGE_INSET : width
  const across = widthScale(seen) * staffScale(layout)
  const chosen = reflowed ? noteSize : undefined
  const sized = (across * (chosen?.size ?? 100)) / 100
  const highest = onSide
    ? systemFit({
        room: height - LEDGERS - (fingers ? FINGERS : 0),
        natural: scoreHeight(score, staves, gap),
        labels,
        most: (across * Math.max(100, ...(chosen?.sizes ?? []))) / 100,
      })
    : Infinity
  const scale = pages ? PRINT_SCALE * staffScale(layout) : Math.min(sized, highest)
  const pinched = chosen && sizesInSight(chosen, (highest / across) * 100)
  const inner = reflowed ? seen : pages ? pageRoom(pageFormat(layout)).width : width
  const room = inner > 0 ? inner / scale - systemLead(score) : Infinity
  const most = reflowed && !onSide ? PHONE_PAGE_MOST : undefined
  const pageSpread = useMemo(
    () => noteSpreads(score.measures, fullLayout(layout).noteSpacing),
    [score, layout],
  )
  const spreads = pages ? pageSpread : undefined
  const systems = useSystems({
    score,
    performance,
    scale,
    chordSymbols,
    staffNames,
    room,
    most,
    perSystem: reflowed || onSide ? undefined : fullLayout(layout).barsPerSystem,
    spreads,
    leastChord: around.leastChord,
  }).slice(0, shown)

  const playingBar = performance.beatGroups[at?.current ?? 0]?.bar
  const holds = (each: ScoreSystem | undefined, bar: number | undefined) =>
    each !== undefined &&
    bar !== undefined &&
    bar >= each.first &&
    bar < each.first + each.score.measures.length
  const planned = (each: ScoreSystem) => scoreHeight(each.score, staves, gap) * scale
  const drawSystem = (each: ScoreSystem, index: number) => {
    const here = holds(each, playingBar)
    const soon = here || holds(systems[index - 1], playingBar) || holds(each, loop?.first)
    return (
      <SheetSystem
        key={each.first}
        system={each}
        at={here ? at : undefined}
        draw={soon ? 'now' : 'near'}
        labels={labels}
        labelSize={labelScale(1, pages)}
        diagrams={around.diagrams}
        height={planned(each)}
        scale={scale}
        fill={inner > 0 ? inner : undefined}
        stretchLastPast={stretchLastPast(layout)}
        gap={gap}
        spread={spreads?.[each.first]}
      />
    )
  }

  const closing = credits?.endText ? <ScoreText look="closing" text={credits.endText} /> : null

  if (reflowed)
    return (
      <ScorePaper
        form="phone"
        view={box}
        className="-mx-gutter"
        foot={credits?.copyright}
        pinched={pinched}
      >
        <ScoreHead title={title} credits={credits} place="phone" />
        {systems.map(drawSystem)}
        {closing}
        {after}
      </ScorePaper>
    )

  if (!pages)
    return (
      <ScorePaper form="lines" view={box} loading={systems.length === 0 && shown === undefined}>
        <ScoreHead title={title} credits={credits} place="lines" />
        {systems.map(drawSystem)}
        {closing}
        {after}
      </ScorePaper>
    )

  return (
    <SheetPages
      systems={systems}
      keyOf={(each) => String(each.first)}
      height={planned}
      row={labels}
      scale={scale}
      braced={staves.length > 1}
      title={title}
      header={credits}
      layout={layout}
      chordSymbols={chordSymbols}
      head={<ScoreHead title={title} credits={credits} place="page" />}
      desk={{ after }}
    >
      {(each) => drawSystem(each, systems.indexOf(each))}
    </SheetPages>
  )
}

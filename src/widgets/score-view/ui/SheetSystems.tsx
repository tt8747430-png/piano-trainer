import { PHONE_PAGE_INSET, PHONE_PAGE_MOST, ScorePaper, ScoreText } from '@piano/ui/music'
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
import { fullLayout, staffScale, staffGapOf, pageFormat } from '@/entities/piece'
import { systemLead, measureWidths, type Score, type StaffLabels } from '@piano/music/notation'
import { labelRow, scoreHeight, SPACE_PX } from '@piano/ui/score'
import { FINGERS, systemFit, widthScale } from '../model/fit-scale'
import { usePlayedSheet, type PlayheadAt, type SheetMusic } from '../model/played-sheet'
import { scoreSystems, type ScoreSystem } from '../model/score-systems'
import { SheetSystem } from './SheetSystem'
import { ScoreHead } from './ScoreHead'
import { systemGap } from '../model/system-gap'
import { SheetPages } from './SheetPages'

function useSystems({
  score,
  performance,
  scale,
  chordSymbols,
  staffNames,
  room,
  most,
}: {
  readonly score: Score
  readonly performance: Performance
  readonly scale: number
  readonly chordSymbols: boolean
  readonly staffNames: StaffLabels
  readonly room: number
  readonly most: number | undefined
}): readonly ScoreSystem[] {
  const widths = useMemo(
    () => measureWidths(score, scale, chordSymbols, staffNames),
    [score, scale, chordSymbols, staffNames],
  )
  return useMemo(
    () => (Number.isFinite(room) ? scoreSystems(score, performance, { room, widths, most }) : []),
    [score, performance, room, widths, most],
  )
}

export function SheetSystems({
  sheet: { title, credits, layout },
  view,
  at,
  systems: shown,
  after,
}: {
  sheet: SheetMusic
  view: Exclude<SheetLayout, 'panorama'>
  at: PlayheadAt
  systems: number | undefined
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
  const labels = labelRow(chordSymbols && performance.chords.length > 0)
  const gap = staffGapOf(layout, chordSymbols)
  const seen = reflowed ? width - PHONE_PAGE_INSET : width
  const across = widthScale(seen) * staffScale(layout)
  const scale = reflowed
    ? across
    : pages
      ? PRINT_SCALE * staffScale(layout)
      : onSide
        ? systemFit({
            room: height - (fingers ? FINGERS : 0),
            natural: scoreHeight(score, staves, gap),
            labels,
            most: across,
          })
        : across
  const page = pageFormat(layout)
  const inner = reflowed ? seen : pages ? pageRoom(page).width : width
  const room = inner > 0 ? inner / scale - systemLead(score) : Infinity
  const most = reflowed ? PHONE_PAGE_MOST : undefined
  const systems = useSystems({
    score,
    performance,
    scale,
    chordSymbols,
    staffNames,
    room,
    most,
  }).slice(0, shown)

  const playingBar = performance.beatGroups[at.current]?.bar
  const holds = (each: ScoreSystem | undefined, bar: number | undefined) =>
    each !== undefined &&
    bar !== undefined &&
    bar >= each.first &&
    bar < each.first + each.score.measures.length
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
        height={scoreHeight(each.score, staves, gap) * scale}
        scale={scale}
        fill={inner > 0 ? inner : undefined}
        gap={gap}
      />
    )
  }

  const closing = credits?.endText ? <ScoreText look="closing" text={credits.endText} /> : null

  if (reflowed)
    return (
      <ScorePaper form="phone" view={box} className="-mx-gutter" foot={credits?.copyright}>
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
      page={page}
      form="pages"
      systems={systems}
      height={(each) => labels + scoreHeight(each.score, staves, gap) * scale}
      title={title}
      credits={credits}
      pages={layout?.pages}
      between={systemGap(layout)}
      dividers={{
        sides: fullLayout(layout).systemDividers,
        space: scale * SPACE_PX,
        braced: staves.length > 1,
      }}
      styles={[layout?.styles]}
      system={(each) => drawSystem(each, systems.indexOf(each))}
      after={after}
    />
  )
}

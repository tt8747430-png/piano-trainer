import {
  PHONE_PAGE_INSET,
  PHONE_PAGE_MOST,
  ScorePaper,
  ScoreText,
  type VerdictMark,
} from '@piano/ui/music'
import { useRef, useMemo, type ReactNode } from 'react'
import type { BarRange } from '@/features/playback'
import type { Performance } from '@piano/music/arrangement'
import type { Tick } from '@piano/music'
import {
  LANDSCAPE_PHONE,
  useMediaQuery,
  PAGE,
  PRINT_SCALE,
  useElementSize,
  type SheetLayout,
} from '@piano/ui/lib'
import {
  fullLayout,
  staffScale,
  type LayoutFormat,
  type SheetHeader,
  staffGapOf,
} from '@/entities/piece'
import {
  systemLead,
  measureWidths,
  type Score,
  type ScoreAnnotation,
  type StaffId,
  type StaffLabels,
} from '@piano/music/notation'
import { labelRow, scoreHeight, SPACE_PX, type Picked } from '@piano/ui/score'
import { FINGERS, systemFit, widthScale } from '../model/fit-scale'
import { scoreSystems, type ScoreSystem } from '../model/score-systems'
import { ELSEWHERE, SheetSystem } from './SheetSystem'
import { ScoreHead } from './ScoreHead'
import { systemGap } from '../model/system-gap'
import { SheetPages } from './SheetPages'
import type { SystemNames } from './use-system-names'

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
  score,
  performance,
  staves,
  staffNames,
  systemNames,
  view,
  title,
  credits,
  layout,
  headings,
  current,
  ahead,
  clock,
  playing,
  loop,
  washed,
  weak,
  systems: shown,
  fingers,
  names,
  positions,
  chordSymbols,
  tempos,
  muted,
  onJump,
  onPick,
  onLoopChange,
  onChoose,
  selected,
  playheadShown,
  verdicts,
  annotations,
  after,
}: {
  after?: ReactNode
  verdicts: ReadonlyMap<string, VerdictMark> | undefined
  annotations: readonly ScoreAnnotation[] | undefined
  score: Score
  performance: Performance
  staves: readonly StaffId[]
  staffNames: StaffLabels
  systemNames: SystemNames
  view: Exclude<SheetLayout, 'panorama'>
  title: string
  credits?: SheetHeader | undefined
  layout?: LayoutFormat | undefined
  headings: readonly string[]
  current: number
  ahead?: (() => readonly number[]) | undefined
  clock?: (() => Tick | null) | null | undefined
  playing: boolean
  loop: BarRange | null
  washed?: readonly number[] | undefined
  weak?: readonly BarRange[] | undefined
  systems?: number | undefined
  fingers: boolean
  names: boolean
  positions: boolean
  chordSymbols: boolean
  tempos: readonly (number | undefined)[]
  muted: StaffId | undefined
  onJump: (beatGroup: number) => void
  onPick: (picked: Picked) => void
  onLoopChange: (loop: BarRange) => void
  onChoose: (bar: number, extend: boolean) => void
  selected: { readonly from: Tick; readonly to: Tick } | undefined
  playheadShown: boolean
}) {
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
  const margin = pages ? PAGE.margin : 0
  const inner = reflowed ? seen : pages ? PAGE.width - 2 * margin : width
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

  const playingBar = performance.beatGroups[current]?.bar
  const holds = (each: ScoreSystem | undefined, bar: number | undefined) =>
    each !== undefined &&
    bar !== undefined &&
    bar >= each.first &&
    bar < each.first + each.score.measures.length
  const drawSystem = (each: ScoreSystem, at: number) => {
    const here = holds(each, playingBar)
    const soon = here || holds(systems[at - 1], playingBar) || holds(each, loop?.first)
    return (
      <SheetSystem
        key={each.first}
        system={each}
        draw={soon ? 'now' : 'near'}
        labels={labels}
        height={scoreHeight(each.score, staves, gap) * scale}
        scale={scale}
        fingers={fingers}
        names={names}
        muted={muted}
        staves={staves}
        staffNames={each.first === 0 ? systemNames.first : systemNames.later}
        fill={inner > 0 ? inner : undefined}
        gap={gap}
        selected={selected}
        performance={performance}
        headings={headings}
        positions={positions}
        chordSymbols={chordSymbols}
        tempos={tempos}
        current={here ? current : ELSEWHERE}
        ahead={here ? ahead : undefined}
        clock={here ? clock : null}
        playing={here && playing}
        loop={loop}
        washed={washed}
        weak={weak}
        playheadShown={playheadShown}
        verdicts={verdicts}
        annotations={annotations}
        onJump={onJump}
        onPick={onPick}
        onLoopChange={onLoopChange}
        onChoose={onChoose}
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

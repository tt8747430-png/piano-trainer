import type { VerdictMark } from '@piano/ui/music'
import type { RefObject } from 'react'
import type { BarRange } from '@/features/playback'
import type { Performance } from '@piano/music/arrangement'
import { opensOnPickup, type Tick } from '@piano/music'
import type { ScoreAnnotation } from '@piano/music/notation'
import { barsBand, Playhead, ScoreMark, type Picked, type ScoreLayout } from '@piano/ui/score'
import { BarTargets } from './BarTargets'
import { CircledNotes } from './CircledNotes'
import { WeakZone } from './WeakZone'
import { LoopBand } from './LoopBand'
import { SheetLabels } from './SheetLabels'
import { VerdictShapes } from './VerdictShapes'
import { BAR_ENDS_HOOK, FIRST_BAR_HOOK, LOOP_SYSTEM_HOOK } from '../model/dom-hooks'
import { lineOfBar, nextLineBar } from '../model/next-line'

export function SheetOverlay({
  layout,
  scroller,
  performance,
  headings,
  positions,
  current,
  clock,
  playing = false,
  loop,
  washed,
  weak,
  playheadShown = true,
  onJump,
  onPick,
  onLoopChange,
  onChoose,
  chordSymbols = true,
  tempos = [],
  firstBar = 0,
  labelSize = 1,
  verdicts,
  annotations,
}: {
  washed?: readonly number[] | undefined
  weak?: readonly BarRange[] | undefined
  verdicts?: ReadonlyMap<string, VerdictMark> | undefined
  annotations?: readonly ScoreAnnotation[] | undefined
  labelSize?: number
  chordSymbols?: boolean
  tempos?: readonly (number | undefined)[]
  firstBar?: number
  layout: ScoreLayout
  scroller?: RefObject<HTMLElement | null> | undefined
  performance: Performance
  headings: readonly string[]
  positions: boolean
  current: number
  clock?: (() => Tick | null) | null | undefined
  playing?: boolean
  loop: BarRange | null
  playheadShown?: boolean
  onJump: (beatGroup: number) => void
  onPick: (picked: Picked) => void
  onLoopChange: (loop: BarRange) => void
  onChoose: (bar: number, extend: boolean) => void
}) {
  const group = performance.beatGroups[current]
  const here =
    group !== undefined && group.bar >= firstBar && group.bar < firstBar + layout.measures.length
  return (
    <>
      <SheetLabels
        layout={layout}
        performance={performance}
        headings={headings}
        positions={positions}
        chordSymbols={chordSymbols}
        tempos={tempos}
        firstBar={firstBar}
        size={labelSize}
      />
      {verdicts ? <VerdictShapes layout={layout} heads={verdicts} /> : null}
      {annotations ? <CircledNotes layout={layout} marks={annotations} /> : null}
      <div
        aria-hidden
        {...LOOP_SYSTEM_HOOK.on()}
        {...FIRST_BAR_HOOK.on(firstBar)}
        {...BAR_ENDS_HOOK.on(layout.measures.map((measure) => measure.x + measure.width).join(','))}
        className="pointer-events-none absolute inset-0"
      />
      {washed
        ?.filter((bar) => bar >= firstBar && bar < firstBar + layout.measures.length)
        .map((bar) => (
          <ScoreMark
            key={bar}
            slot="washed"
            kind="loop"
            box={barsBand(layout, bar - firstBar, bar - firstBar, {
              top: layout.staffTop,
              bottom: layout.staffBottom,
            })}
          />
        ))}
      {weak
        ?.filter((zone) => !loop || zone.last < loop.first || zone.first > loop.last)
        .map((zone) => (
          <WeakZone
            key={zone.first}
            layout={layout}
            zone={zone}
            firstBar={firstBar}
            bars={performance.bars}
            pickup={opensOnPickup(performance.bars, performance.meter)}
            onLoop={onLoopChange}
          />
        ))}
      {loop ? (
        <LoopBand
          layout={layout}
          loop={loop}
          onChange={onLoopChange}
          firstBar={firstBar}
          lastPieceBar={performance.bars.length - 1}
          bars={performance.bars}
          pickup={opensOnPickup(performance.bars, performance.meter)}
        />
      ) : null}
      {group && here ? (
        <Playhead
          layout={layout}
          tick={group.tick}
          clock={clock}
          playing={playing}
          scroller={scroller}
          hidden={!playheadShown}
          lights
          nextLine={() => {
            const bar = nextLineBar(performance.beatGroups, current, loop, {
              first: firstBar,
              last: firstBar + layout.measures.length - 1,
            })
            return bar === null ? null : lineOfBar(bar)
          }}
        />
      ) : null}
      <BarTargets
        layout={layout}
        performance={performance}
        positions={positions}
        current={group?.bar}
        onJump={onJump}
        onPick={onPick}
        onChoose={onChoose}
        firstBar={firstBar}
      />
    </>
  )
}

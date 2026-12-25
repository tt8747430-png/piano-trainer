import type { RefObject } from 'react'
import type { BarRange } from '@/features/playback'
import type { Performance } from '@/shared/lib/arrangement'
import { opensOnPickup, type Tick } from '@/shared/lib/music'
import type { ScoreAnnotation } from '@/shared/lib/notation'
import type { VerdictMark } from '@/shared/ui'
import { barsBand, Playhead, ScoreMark, type Picked, type ScoreLayout } from '@/shared/ui/score'
import { BarTargets } from './BarTargets'
import { CircledNotes } from './CircledNotes'
import { LoopBand } from './LoopBand'
import { SheetLabels } from './SheetLabels'
import { VerdictShapes } from './VerdictShapes'
import { BAR_ENDS_HOOK, FIRST_BAR_HOOK, LOOP_SYSTEM_HOOK } from '../model/dom-hooks'

export function SheetOverlay({
  layout,
  scroller,
  performance,
  headings,
  positions,
  current,
  clock,
  loop,
  washed,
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
          scroller={scroller}
          hidden={!playheadShown}
          lights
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

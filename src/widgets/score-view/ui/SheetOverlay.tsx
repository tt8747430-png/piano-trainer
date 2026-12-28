import type { VerdictMark } from '@piano/ui/music'
import type { BarRange } from '@/features/playback'
import type { Performance } from '@piano/music/arrangement'
import { opensOnPickup } from '@piano/music'
import type { ScoreAnnotation } from '@piano/music/notation'
import type { Picked, ScoreLayout } from '@piano/ui/score'
import { BarTargets } from './BarTargets'
import { CircledNotes } from './CircledNotes'
import { LoopWeakBars } from './LoopWeakBars'
import { LoopHandles } from './LoopHandles'
import { SheetLabels } from './SheetLabels'
import { VerdictShapes } from './VerdictShapes'
import { weakShown } from '../model/sheet-marks'
import { BAR_ENDS_HOOK, FIRST_BAR_HOOK, LOOP_SYSTEM_HOOK } from '../model/dom-hooks'

export function SheetOverlay({
  layout,
  performance,
  headings,
  positions,
  current,
  loop,
  weak,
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
  weak?: readonly BarRange[] | undefined
  verdicts?: ReadonlyMap<string, VerdictMark> | undefined
  annotations?: readonly ScoreAnnotation[] | undefined
  labelSize?: number
  chordSymbols?: boolean
  tempos?: readonly (number | undefined)[]
  firstBar?: number
  layout: ScoreLayout
  performance: Performance
  headings: readonly string[]
  positions: boolean
  current: number
  loop: BarRange | null
  onJump: (beatGroup: number) => void
  onPick: (picked: Picked) => void
  onLoopChange: (loop: BarRange) => void
  onChoose: (bar: number, extend: boolean) => void
}) {
  const group = performance.beatGroups[current]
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
      {weakShown({ loop, weak }).map((zone) => (
        <LoopWeakBars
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
        <LoopHandles
          layout={layout}
          loop={loop}
          onChange={onLoopChange}
          firstBar={firstBar}
          lastPieceBar={performance.bars.length - 1}
          bars={performance.bars}
          pickup={opensOnPickup(performance.bars, performance.meter)}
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

import type { VerdictMark } from '@piano/ui/music'
import { memo } from 'react'
import type { BarRange } from '@/features/playback'
import type { Performance } from '@piano/music/arrangement'
import type { Midi, Tick } from '@piano/music'
import type { ScoreAnnotation, StaffId, StaffLabels } from '@piano/music/notation'
import { ScoreView, type Picked } from '@piano/ui/score'
import type { ScoreSystem } from '../model/score-systems'
import { SheetOverlay } from './SheetOverlay'
import { SLOT_HOOK } from '@piano/ui/lib'

export const ELSEWHERE = -1

interface SheetSystemProps {
  readonly system: ScoreSystem
  readonly labels: number
  readonly height: number
  readonly scale: number
  readonly fingers: boolean
  readonly names: boolean
  readonly muted: StaffId | undefined
  readonly staves: readonly StaffId[]
  readonly staffNames: StaffLabels | undefined
  readonly fill: number | undefined
  readonly gap: number
  readonly selected:
    | {
        readonly staff?: StaffId
        readonly from: Tick
        readonly to: Tick
        readonly midi?: Midi | undefined
      }
    | undefined
  readonly performance: Performance
  readonly headings: readonly string[]
  readonly positions: boolean
  readonly chordSymbols: boolean
  readonly tempos: readonly (number | undefined)[]
  readonly current: number
  readonly clock: (() => Tick | null) | null | undefined
  readonly playing: boolean
  readonly loop: BarRange | null
  readonly washed?: readonly number[] | undefined
  readonly playheadShown: boolean
  readonly verdicts?: ReadonlyMap<string, VerdictMark> | undefined
  readonly annotations?: readonly ScoreAnnotation[] | undefined
  readonly onJump: (beatGroup: number) => void
  readonly onPick: (picked: Picked) => void
  readonly onLoopChange: (loop: BarRange) => void
  readonly onChoose: (bar: number, extend: boolean) => void
}

function SheetSystemView({
  system: system,
  labels,
  height,
  scale,
  fingers,
  names,
  muted,
  staves,
  staffNames,
  fill,
  gap,
  selected,
  ...overlay
}: SheetSystemProps) {
  return (
    <div
      {...SLOT_HOOK.on('sheet-system')}
      className="relative shrink-0 scroll-my-4 drawn-in-sight landscape-phone:scroll-my-0"
      style={{ paddingTop: labels, minHeight: labels + height }}
    >
      <ScoreView
        score={system.score}
        scale={scale}
        fingers={fingers}
        names={names}
        muted={muted}
        staves={staves}
        timeBefore={system.timeBefore}
        next={system.next}
        labels={staffNames}
        fill={fill}
        gap={gap}
        labelRow={labels}
        selected={selected}
      >
        {(layout) => <SheetOverlay layout={layout} firstBar={system.first} {...overlay} />}
      </ScoreView>
    </div>
  )
}

export const SheetSystem = memo(SheetSystemView)

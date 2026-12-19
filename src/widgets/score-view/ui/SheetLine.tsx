import { memo } from 'react'
import type { BarRange } from '@/features/playback'
import type { Performance } from '@/shared/lib/arrangement'
import type { Midi, Tick } from '@/shared/lib/music'
import type { StaffId, StaffLabels } from '@/shared/lib/notation'
import type { VerdictMark } from '@/shared/ui'
import { ScoreView, type Picked } from '@/shared/ui/score'
import type { ScoreLine } from '../model/score-lines'
import { SheetOverlay } from './SheetOverlay'
import { SLOT_HOOK } from '@/shared/lib'

export const ELSEWHERE = -1

interface SheetLineProps {
  readonly line: ScoreLine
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
  readonly loop: BarRange | null
  readonly washed?: readonly number[] | undefined
  readonly playheadShown: boolean
  readonly verdicts?: ReadonlyMap<string, VerdictMark> | undefined
  readonly onJump: (beatGroup: number) => void
  readonly onPick: (picked: Picked) => void
  readonly onLoopChange: (loop: BarRange) => void
  readonly onChoose: (bar: number, extend: boolean) => void
}

function SheetLineView({
  line,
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
}: SheetLineProps) {
  return (
    <div
      {...SLOT_HOOK.on('sheet-line')}
      className="relative scroll-my-4 drawn-in-sight"
      style={{ paddingTop: labels, containIntrinsicSize: `auto ${labels + height}px` }}
    >
      <ScoreView
        score={line.score}
        scale={scale}
        fingers={fingers}
        names={names}
        muted={muted}
        staves={staves}
        timeBefore={line.timeBefore}
        next={line.next}
        labels={staffNames}
        fill={fill}
        gap={gap}
        selected={selected}
      >
        {(layout) => <SheetOverlay layout={layout} firstBar={line.first} {...overlay} />}
      </ScoreView>
    </div>
  )
}

export const SheetLine = memo(SheetLineView)

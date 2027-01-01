import type { Meter } from '@piano/music'
import type { Performance } from '@piano/music/arrangement'
import type { StaffId } from '@piano/music/notation'
import { takeBarCount, writtenBars } from './bars'
import type { Played, Take } from './types'

interface Recorded {
  readonly pieceId: Take['pieceId']
  readonly played: Played
  readonly plan: { readonly tempo: number; readonly meter: Meter; readonly from: number }
  readonly performance: Performance
  readonly staves?: readonly StaffId[] | undefined
}

export const takeOf = ({
  pieceId,
  played,
  plan,
  performance,
  staves,
}: Recorded): Omit<Take, 'id'> => ({
  pieceId,
  made: Date.now(),
  tempo: plan.tempo,
  meter: plan.meter,
  fromBar: plan.from + 1,
  written: writtenBars(performance.bars, plan.from, takeBarCount(played)),
  ...played,
  ...(staves ? { staves } : {}),
})

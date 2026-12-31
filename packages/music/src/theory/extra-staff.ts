import type { Hand } from './fingering'

export const EXTRA_SIDES = ['above', 'below'] as const
export type ExtraSide = (typeof EXTRA_SIDES)[number]

export interface BarRun {
  readonly first: number
  readonly last: number
}

export interface ExtraStaff {
  readonly hand: Hand
  readonly side: ExtraSide
  readonly bars: readonly BarRun[]
}

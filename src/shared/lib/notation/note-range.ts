import type { Midi } from '@/shared/lib/music'
import type { StaffId } from './types'

export interface NoteRange {
  readonly comfortable: readonly [low: number, high: number]
  readonly professional: readonly [low: number, high: number]
}

export type NoteRanges = Readonly<Partial<Record<StaffId, NoteRange>>>

export type RangeReach = 'comfortable' | 'professional' | 'beyond'

const within = (key: Midi, [low, high]: readonly [number, number]) => key >= low && key <= high

export const reachOf = (key: Midi, range: NoteRange): RangeReach =>
  within(key, range.comfortable)
    ? 'comfortable'
    : within(key, range.professional)
      ? 'professional'
      : 'beyond'

export const PIANO_RANGE: NoteRange = { comfortable: [21, 108], professional: [21, 108] }

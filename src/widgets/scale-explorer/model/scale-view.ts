import {
  type ComparedScale,
  type Fingering,
  type NoteParam,
  type ScaleKind,
} from '@/shared/lib/music'
import type { Hands, PracticeRhythm, RunDirection } from '@/shared/lib/schedule'

export const STAFF_MARKS = ['fingers', 'degrees', 'steps'] as const
export type StaffMarks = (typeof STAFF_MARKS)[number]

export const RUN_OCTAVES = [1, 2, 3, 4] as const
type RunOctaves = (typeof RUN_OCTAVES)[number]

export interface ScaleView {
  readonly root: NoteParam
  readonly kind: ScaleKind
  readonly start: number
  readonly marks: StaffMarks
  readonly octaves: RunOctaves
  readonly direction?: Exclude<RunDirection, 'both'>
  readonly compare?: ComparedScale
  readonly fingering?: Fingering
  readonly rhythm: PracticeRhythm
  readonly tempo: number
  readonly hands: Hands
}

import type { LeftFigureId, PatternChoice, RightFigureId } from '@/entities/pattern'
import type { ChordSize, Inversion, KeyWalk, NoteParam } from '@/shared/lib/music'

export const PLAYED_CLEFS = ['treble', 'bass'] as const
export type PlayedClef = (typeof PLAYED_CLEFS)[number]

export interface SetupParams {
  readonly transpose?: number
  readonly tonic?: NoteParam
  readonly tkey?: boolean
  readonly tchords?: boolean
  readonly clef?: PlayedClef
  readonly pattern?: PatternChoice
  readonly rh?: RightFigureId
  readonly lh?: LeftFigureId
  readonly chordSize?: ChordSize
  readonly inversion?: Inversion
  readonly nearest?: boolean
  readonly walk?: KeyWalk
}

export type SetupChange = Partial<SetupParams>

export type FigureChange = Pick<SetupChange, 'pattern' | 'rh' | 'lh' | 'inversion' | 'nearest'>

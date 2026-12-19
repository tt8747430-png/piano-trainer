import { isOneOf } from '@/shared/lib'
import {
  FINGERINGS,
  type ChordQuality,
  type Fingering,
  type Inversion,
  type ScaleKind,
  type SpelledNote,
} from '@/shared/lib/music'
import {
  HANON_NUMBERS,
  HANON_RHYTHMS,
  type ChordToneFrom,
  type HanonNumber,
  type HanonRhythm,
} from '@/shared/lib/exercise'

export const OCTAVES = [1, 2, 3, 4] as const
export type Octaves = (typeof OCTAVES)[number]

export const ARPEGGIO_QUALITIES = [
  'maj',
  'min',
  'dim',
  'aug',
  'sus2',
  'sus4',
  'd7',
  'maj7',
  'm7',
  'mM7',
  'hd',
  'o7',
  's5',
] as const satisfies readonly ChordQuality[]
type ArpeggioQuality = (typeof ARPEGGIO_QUALITIES)[number]

export const FIGURE_IDS = ['1234', '1324', '1235', '1353', '3212'] as const
export type FigureId = (typeof FIGURE_IDS)[number]

export const FIGURES = {
  '1234': [0, 1, 2, 3],
  '1324': [0, 2, 1, 3],
  '1235': [0, 1, 2, 4],
  '1353': [0, 2, 4, 2],
  '3212': [2, 1, 0, 1],
} as const satisfies Readonly<Record<FigureId, readonly number[]>>

export const EXERCISE_VOICINGS = ['close', 'drop2'] as const
type ExerciseVoicing = (typeof EXERCISE_VOICINGS)[number]

export const CHORD_TONES = [
  'root',
  'third',
  'fifth',
  'seventh',
] as const satisfies readonly ChordToneFrom[]

export const TONALITIES = ['major', 'minor'] as const
export type Tonality = (typeof TONALITIES)[number]

export interface ExerciseChoice {
  readonly root: SpelledNote
  readonly kind: ScaleKind
  readonly octaves: Octaves
  readonly start: number
  readonly fingering: Fingering
  readonly quality: ArpeggioQuality
  readonly inversion: Inversion
  readonly figure: FigureId
  readonly voicing: ExerciseVoicing
  readonly from: ChordToneFrom
  readonly tonality: Tonality
  readonly hanon: HanonNumber
  readonly rhythm: HanonRhythm
  readonly rhOctave?: number
  readonly lhOctave?: number
}

export const isOctaves = isOneOf(OCTAVES)
export const isArpeggioQuality = isOneOf(ARPEGGIO_QUALITIES)
export const isFigureId = isOneOf(FIGURE_IDS)
export const isExerciseVoicing = isOneOf(EXERCISE_VOICINGS)
export const isChordTone = isOneOf(CHORD_TONES)
export const isTonality = isOneOf(TONALITIES)
export const isFingering = isOneOf(FINGERINGS)
export const isHanonNumber = isOneOf(HANON_NUMBERS)
export const isHanonRhythm = isOneOf(HANON_RHYTHMS)

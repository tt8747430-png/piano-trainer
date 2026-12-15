import type { Stage } from '@/entities/step'
import type { LocalText } from '@/shared/i18n'
import type { Inversion, ScaleKind } from '@/shared/lib/music'
import type { SwingFeel } from '@/shared/lib/schedule'
import type { ExerciseChoice, FigureId, Octaves } from './choice'

export const EXERCISE_GROUPS = [
  'scales',
  'arpeggios',
  'barryHarris',
  'jonny',
  'virtuoso',
  'fiveFinger',
] as const
export type ExerciseGroup = (typeof EXERCISE_GROUPS)[number]

export const EXERCISE_SHELVES = ['technique', 'jazz'] as const
export type ExerciseShelf = (typeof EXERCISE_SHELVES)[number]
export const SHELF_GROUPS: Readonly<Record<ExerciseShelf, readonly ExerciseGroup[]>> = {
  technique: ['virtuoso', 'fiveFinger'],
  jazz: ['barryHarris', 'jonny'],
}

export const EXERCISE_IDS = [
  'scale',
  'thirds',
  'sixths',
  'groups',
  'contrary',
  'scale-routine',
  'arpeggio',
  'inversions',
  'sixth-diminished',
  'sixth-diminished-chords',
  'dominant-scale',
  'from-third',
  'drop-two',
  'two-five-one-scale',
  'inner-voice',
  'modes',
  'rapid-switch',
  'pattern-shifting',
  'five-finger',
  'hanon',
] as const
export type ExerciseId = (typeof EXERCISE_IDS)[number]

interface ExerciseFields {
  readonly root: 'scale' | 'chord' | 'key'
  readonly kind?: readonly ScaleKind[]
  readonly octaves?: readonly Octaves[]
  readonly start?: true
  readonly fingering?: true
  readonly quality?: true
  readonly inversion?: readonly Inversion[]
  readonly figure?: readonly FigureId[]
  readonly voicing?: true
  readonly from?: true
  readonly tonality?: true
  readonly hanon?: true
  readonly rhythm?: true
  readonly handOctaves?: true
}

export interface ExerciseOptions {
  readonly oneKey?: true
  readonly bothHands?: true
}

export interface Exercise {
  readonly id: ExerciseId
  readonly group: ExerciseGroup
  readonly stage: Stage
  readonly name: LocalText
  readonly mark?: string
  readonly focus?: LocalText
  readonly trains: LocalText
  readonly how: LocalText
  readonly options: ExerciseOptions
  readonly fields: ExerciseFields
  readonly own: Partial<ExerciseChoice>
  readonly tempo: number
  readonly swing: SwingFeel
}

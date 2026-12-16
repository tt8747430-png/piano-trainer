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

export type ExerciseId = string

export const EXERCISE_DRILLS = [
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
export type ExerciseDrill = (typeof EXERCISE_DRILLS)[number]

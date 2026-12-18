export type ExerciseGroup = string
export type ExerciseShelf = string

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

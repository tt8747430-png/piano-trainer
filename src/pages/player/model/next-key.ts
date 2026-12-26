import { usualRoot, type Exercise, type ExerciseChoice } from '@/entities/exercise'
import { pitchClass, pitchClassOf, type SpelledNote } from '@/shared/lib/music'

const FIFTH = 7
const KEYS = 12

const stepOf = (order?: 'chromatic') => (order === 'chromatic' ? 1 : FIFTH)

export const nextKey = (
  exercise: Exercise,
  choice: ExerciseChoice,
  order?: 'chromatic',
): SpelledNote => usualRoot(exercise, pitchClass(pitchClassOf(choice.root) + stepOf(order)), choice)

export const keyPlace = (root: SpelledNote, first: SpelledNote, order?: 'chromatic'): number =>
  (((pitchClassOf(root) - pitchClassOf(first) + KEYS) * stepOf(order)) % KEYS) + 1

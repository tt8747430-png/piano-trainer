import { isOneOf } from '@/shared/lib'
import { EXERCISES } from '../content/catalog'
import {
  EXERCISE_IDS,
  EXERCISE_SHELVES,
  SHELF_GROUPS,
  type Exercise,
  type ExerciseGroup,
  type ExerciseId,
  type ExerciseShelf,
} from './types'

export const isExerciseId = isOneOf(EXERCISE_IDS)

const BY_ID = new Map(EXERCISES.map((exercise) => [exercise.id, exercise] as const))

export function exerciseOf(id: ExerciseId): Exercise {
  const exercise = BY_ID.get(id)
  if (!exercise) throw new RangeError(`No exercise ${id}`)
  return exercise
}

export const exercisesIn = (group: ExerciseGroup): readonly Exercise[] =>
  EXERCISES.filter((exercise) => exercise.group === group)

export const isExerciseShelf = isOneOf(EXERCISE_SHELVES)

export const shelfOf = (group: ExerciseGroup): ExerciseShelf | undefined =>
  EXERCISE_SHELVES.find((shelf) => SHELF_GROUPS[shelf].includes(group))

export const exercisesOnShelf = (shelf: ExerciseShelf): readonly Exercise[] =>
  SHELF_GROUPS[shelf].flatMap(exercisesIn)

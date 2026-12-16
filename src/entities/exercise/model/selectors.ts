import { isOneOf } from '@/shared/lib'
import { EXERCISES } from '../content/catalog'
import type { Exercise } from './exercise-schema'
import {
  EXERCISE_SHELVES,
  SHELF_GROUPS,
  type ExerciseDrill,
  type ExerciseGroup,
  type ExerciseId,
  type ExerciseShelf,
} from './types'

const BY_ID = new Map(EXERCISES.map((exercise) => [exercise.id, exercise] as const))

export const isExerciseId = (value: unknown): value is ExerciseId =>
  typeof value === 'string' && BY_ID.has(value)

export function exerciseOf(id: ExerciseId): Exercise {
  const exercise = BY_ID.get(id)
  if (!exercise) throw new RangeError(`No exercise ${id}`)
  return exercise
}

export const exerciseFor = (drill: ExerciseDrill): Exercise | undefined =>
  EXERCISES.find((exercise) => exercise.drill === drill)

export const exercisesIn = (group: ExerciseGroup): readonly Exercise[] =>
  EXERCISES.filter((exercise) => exercise.group === group)

export const isExerciseShelf = isOneOf(EXERCISE_SHELVES)

export const shelfOf = (group: ExerciseGroup): ExerciseShelf | undefined =>
  EXERCISE_SHELVES.find((shelf) => SHELF_GROUPS[shelf].includes(group))

export const exercisesOnShelf = (shelf: ExerciseShelf): readonly Exercise[] =>
  SHELF_GROUPS[shelf].flatMap(exercisesIn)

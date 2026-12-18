import { contentOfKind, perContentRevision } from '@/shared/api/content'
import { inContentOrder, isOneOf } from '@/shared/lib'
import type { HanonFigure, HanonNumber } from '@/shared/lib/exercise'
import { parseExercise, type Exercise } from './exercise-schema'
import {
  EXERCISE_SHELVES,
  SHELF_GROUPS,
  type ExerciseDrill,
  type ExerciseGroup,
  type ExerciseId,
  type ExerciseShelf,
} from './types'

const catalog = perContentRevision(() => {
  const all = inContentOrder(contentOfKind('exercise', parseExercise))
  return { all, byId: new Map(all.map((exercise) => [exercise.id, exercise] as const)) }
})

export const allExercises = (): readonly Exercise[] => catalog().all

export const isExerciseId = (value: unknown): value is ExerciseId =>
  typeof value === 'string' && catalog().byId.has(value)

export function exerciseOf(id: ExerciseId): Exercise {
  const exercise = catalog().byId.get(id)
  if (!exercise) throw new RangeError(`No exercise ${id}`)
  return exercise
}

export const exerciseFor = (drill: ExerciseDrill): Exercise | undefined =>
  allExercises().find((exercise) => exercise.drill === drill)

export function hanonFigure(number: HanonNumber): HanonFigure {
  const figure = exerciseFor('hanon')?.hanonFigures?.[number - 1]
  if (!figure) throw new RangeError(`No figure for Hanon ${number}`)
  return figure
}

export const exercisesIn = (group: ExerciseGroup): readonly Exercise[] =>
  allExercises().filter((exercise) => exercise.group === group)

export const isExerciseShelf = isOneOf(EXERCISE_SHELVES)

export const shelfOf = (group: ExerciseGroup): ExerciseShelf | undefined =>
  EXERCISE_SHELVES.find((shelf) => SHELF_GROUPS[shelf].includes(group))

export const exercisesOnShelf = (shelf: ExerciseShelf): readonly Exercise[] =>
  SHELF_GROUPS[shelf].flatMap(exercisesIn)

import { contentOfKind, perContentRevision } from '@/shared/api/content'
import { groupName, groupsOf, isGroupIn, type Group } from '@/entities/group/@x/exercise'
import type { LocalText } from '@/shared/i18n/local-text'
import { inContentOrder } from '@/shared/lib'
import type { HanonFigure, HanonNumber } from '@/shared/lib/exercise'
import { parseExercise, type Exercise } from './exercise-schema'
import {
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

export const exerciseShelves = (): readonly Group[] => groupsOf('exercise-shelf')

export const isExerciseShelf = (value: unknown): value is ExerciseShelf =>
  isGroupIn('exercise-shelf', value)

export const groupsOnShelf = (shelf: ExerciseShelf): readonly Group[] =>
  groupsOf('exercise-group').filter((group) => group.shelf === shelf)

export const shelfOf = (group: ExerciseGroup): ExerciseShelf | undefined =>
  groupsOf('exercise-group').find(({ key }) => key === group)?.shelf

export const exercisesOnShelf = (shelf: ExerciseShelf): readonly Exercise[] =>
  groupsOnShelf(shelf).flatMap(({ key }) => exercisesIn(key))

export const exerciseGroupName = (group: ExerciseGroup, locale: keyof LocalText): string =>
  groupName('exercise-group', group)?.[locale] ?? group

export const exerciseShelfName = (shelf: ExerciseShelf, locale: keyof LocalText): string =>
  groupName('exercise-shelf', shelf)?.[locale] ?? shelf

import type { Locale, LocalText } from '@piano/ui/lib'
import type { CoverLook } from '@piano/ui/music'
import {
  composeSources,
  createRepositoryContext,
  unchanging,
  type ItemRepository,
  type ItemSource,
} from '@/shared/lib'
import type { CourseTemplate } from './personal/template'
import { useMemo } from 'react'
import { allCourses, courseShelves, onShelves, type ShelvedCourses } from './selectors'
import type { Course } from './types'

interface CourseChange {
  readonly title?: LocalText
  readonly summary?: LocalText
  readonly lessons?: readonly string[]
}

export interface CourseEditing {
  readonly rename: (id: string, name: string, locale: Locale) => boolean
  readonly duplicate: (
    id: string,
    copyOf: (name: string) => string,
    locale: Locale,
  ) => string | null
  readonly save: (id: string, change: CourseChange) => boolean
  readonly lessonIds: (id: string) => readonly string[]
  readonly holdLesson: (id: string, lessonId: string, held: boolean) => boolean
  readonly setLook: (id: string, look: CoverLook) => boolean
  readonly setShelf: (id: string, shelf: string) => boolean
  readonly remove: (id: string) => (() => void) | null
}

export interface CourseMaking {
  readonly create: (name: string, look: CoverLook, shelf: string) => string | null
  readonly createFrom: (
    template: CourseTemplate,
    name: string,
    look: CoverLook,
    shelf: string,
  ) => string | null
}

export type CourseSource = ItemSource<Course, CourseEditing, CourseMaking>
export type Courses = ItemRepository<Course, CourseEditing, CourseMaking>

export const catalogCourseSource: CourseSource = { items: allCourses, subscribe: unchanging }

export const composeCourses = (sources: readonly CourseSource[]): Courses => composeSources(sources)

const context = createRepositoryContext<Course, CourseEditing, CourseMaking>('Courses')

export const CoursesProvider = context.Provider
export const useCoursesRepository = context.useRepository
export const useCourses = context.useItems
export const useEditableCourses = context.useEditableItems
export const useCourse = context.useItem
export const useCourseEditing = context.useEditing
export const useCourseMaking = context.useMaking

export function useShelvedCourses(): readonly ShelvedCourses[] {
  const courses = useCourses()
  return useMemo(() => onShelves(courses, courseShelves()), [courses])
}

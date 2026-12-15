import { lessonById, type Lesson } from '@/entities/lesson'
import type { OwnLessonsState } from './store'
import {
  isOwnLessonId,
  type OwnCourse,
  type OwnCourseId,
  type OwnLesson,
  type OwnLessonId,
} from './types'

export const selectOwnLessons = (state: OwnLessonsState): readonly OwnLesson[] => state.lessons

export const selectOwnLesson =
  (id: string) =>
  (state: OwnLessonsState): OwnLesson | undefined =>
    state.lessons.find((lesson) => lesson.id === id)

export const selectOwnCourses = (state: OwnLessonsState): readonly OwnCourse[] => state.courses

export const selectOwnCourse =
  (id: string) =>
  (state: OwnLessonsState): OwnCourse | undefined =>
    state.courses.find((course) => course.id === id)

export interface CourseLesson {
  readonly lesson: Lesson
  readonly own: boolean
}

export function ownCourseLessons(
  course: OwnCourse,
  lessons: readonly OwnLesson[],
): readonly CourseLesson[] {
  const own = new Map<string, OwnLesson>(lessons.map((lesson) => [lesson.id, lesson]))
  return course.lessons.flatMap((id): CourseLesson[] => {
    const lesson = isOwnLessonId(id) ? own.get(id) : lessonById(id)
    return lesson ? [{ lesson, own: isOwnLessonId(id) }] : []
  })
}

export const coursesWith = (
  state: OwnLessonsState,
  lessonId: OwnLessonId | string,
): readonly OwnCourseId[] =>
  state.courses.filter((course) => course.lessons.includes(lessonId)).map((course) => course.id)

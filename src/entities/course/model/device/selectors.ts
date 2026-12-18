import { lessonById, type Lesson } from '@/entities/lesson/@x/course'
import type { DeviceCoursesState } from './store'
import { isOwnLessonId, type OwnCourse, type OwnLesson } from './types'

export const selectDeviceLessons = (state: DeviceCoursesState): readonly OwnLesson[] =>
  state.lessons

export const selectDeviceLesson =
  (id: string) =>
  (state: DeviceCoursesState): OwnLesson | undefined =>
    state.lessons.find((lesson) => lesson.id === id)

export const selectDeviceCourses = (state: DeviceCoursesState): readonly OwnCourse[] =>
  state.courses

export const selectDeviceCourse =
  (id: string) =>
  (state: DeviceCoursesState): OwnCourse | undefined =>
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

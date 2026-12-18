import { lessonById, type Lesson } from '@/entities/lesson/@x/course'
import type { DeviceCoursesState } from './store'
import { isDeviceLessonId, type OwnCourse } from './types'

export const selectDeviceLessons = (state: DeviceCoursesState): readonly Lesson[] => state.lessons

export const selectDeviceLesson =
  (id: string) =>
  (state: DeviceCoursesState): Lesson | undefined =>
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
  lessons: readonly Lesson[],
): readonly CourseLesson[] {
  const own = new Map<string, Lesson>(lessons.map((lesson) => [lesson.id, lesson]))
  return course.lessons.flatMap((id): CourseLesson[] => {
    const lesson = isDeviceLessonId(id) ? own.get(id) : lessonById(id)
    return lesson ? [{ lesson, own: isDeviceLessonId(id) }] : []
  })
}

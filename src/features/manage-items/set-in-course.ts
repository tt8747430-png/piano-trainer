import { type OwnCourseId, type OwnLessonId, type DeviceCoursesStore } from '@/entities/course'
import { saveOwnCourse } from './save-course'

export function setInCourse(
  store: DeviceCoursesStore,
  id: OwnCourseId,
  lessonId: OwnLessonId,
  inIt: boolean,
): boolean {
  const course = store.getState().courses.find((each) => each.id === id)
  if (!course || course.lessons.includes(lessonId) === inIt) return false
  const lessons = inIt
    ? [...course.lessons, lessonId]
    : course.lessons.filter((each) => each !== lessonId)
  return saveOwnCourse(store, { ...course, lessons })
}

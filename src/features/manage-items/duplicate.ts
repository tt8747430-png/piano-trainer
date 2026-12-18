import type { Lesson } from '@/entities/lesson'
import {
  MOST_OWN,
  deviceCourseId,
  deviceLessonId,
  ownName,
  ownTitle,
  type OwnCourse,
  type DeviceCourseId,
  type DeviceLessonId,
  type DeviceCoursesStore,
} from '@/entities/course'

export function duplicateOwnLesson(
  store: DeviceCoursesStore,
  id: string,
  name: string,
): DeviceLessonId | null {
  const kept = ownName(name)
  const { lessons, nextLesson } = store.getState()
  const at = lessons.findIndex((each) => each.id === id)
  const lesson = lessons[at]
  if (!kept || !lesson || lessons.length >= MOST_OWN) return null
  const copyId = deviceLessonId(nextLesson)
  const copy: Lesson = { ...lesson, id: copyId, title: ownTitle(kept) }
  store.setState({
    lessons: [...lessons.slice(0, at + 1), copy, ...lessons.slice(at + 1)],
    nextLesson: nextLesson + 1,
  })
  return copyId
}

export function duplicateOwnCourse(
  store: DeviceCoursesStore,
  id: string,
  name: string,
): DeviceCourseId | null {
  const kept = ownName(name)
  const { courses, nextCourse } = store.getState()
  const at = courses.findIndex((each) => each.id === id)
  const course = courses[at]
  if (!kept || !course || courses.length >= MOST_OWN) return null
  const copy: OwnCourse = { ...course, id: deviceCourseId(nextCourse), title: ownTitle(kept) }
  store.setState({
    courses: [...courses.slice(0, at + 1), copy, ...courses.slice(at + 1)],
    nextCourse: nextCourse + 1,
  })
  return copy.id
}

import type { Lesson } from '@/entities/lesson'
import {
  MOST_DEVICE_ITEMS,
  learnerCourseId,
  learnerLessonId,
  keptName,
  bothLanguages,
  type OwnCourse,
  type LearnerCourseId,
  type LearnerLessonId,
  type LearnerCoursesStore,
} from '@/entities/course'

export function duplicateDeviceLesson(
  store: LearnerCoursesStore,
  id: string,
  name: string,
): LearnerLessonId | null {
  const kept = keptName(name)
  const { lessons, nextLesson } = store.getState()
  const at = lessons.findIndex((each) => each.id === id)
  const lesson = lessons[at]
  if (!kept || !lesson || lessons.length >= MOST_DEVICE_ITEMS) return null
  const copyId = learnerLessonId(nextLesson)
  const copy: Lesson = { ...lesson, id: copyId, title: bothLanguages(kept) }
  store.setState({
    lessons: [...lessons.slice(0, at + 1), copy, ...lessons.slice(at + 1)],
    nextLesson: nextLesson + 1,
  })
  return copyId
}

export function duplicateDeviceCourse(
  store: LearnerCoursesStore,
  id: string,
  name: string,
): LearnerCourseId | null {
  const kept = keptName(name)
  const { courses, nextCourse } = store.getState()
  const at = courses.findIndex((each) => each.id === id)
  const course = courses[at]
  if (!kept || !course || courses.length >= MOST_DEVICE_ITEMS) return null
  const copy: OwnCourse = { ...course, id: learnerCourseId(nextCourse), title: bothLanguages(kept) }
  store.setState({
    courses: [...courses.slice(0, at + 1), copy, ...courses.slice(at + 1)],
    nextCourse: nextCourse + 1,
  })
  return copy.id
}

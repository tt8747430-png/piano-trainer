import type { Lesson } from '@/entities/lesson'
import {
  MOST_OWN,
  deviceCourseId,
  deviceLessonId,
  ownName,
  ownTitle,
  type OwnCourse,
  type DeviceCourseId,
  type OwnCourseTemplate,
  type DeviceCoursesStore,
} from '@/entities/course'

export function createOwnCourseFrom(
  store: DeviceCoursesStore,
  template: OwnCourseTemplate,
  name: string,
): DeviceCourseId | null {
  const kept = ownName(name)
  const { lessons, courses, nextLesson, nextCourse } = store.getState()
  if (!kept || courses.length >= MOST_OWN || lessons.length + template.lessons.length > MOST_OWN)
    return null
  const copies: Lesson[] = template.lessons.map((lesson, at) => {
    const { after: _after, ...rest } = lesson
    return { ...rest, id: deviceLessonId(nextLesson + at) }
  })
  const id = deviceCourseId(nextCourse)
  const course: OwnCourse = {
    id,
    title: ownTitle(kept),
    line: template.line,
    look: template.look,
    lessons: copies.map((copy) => copy.id),
  }
  store.setState({
    lessons: [...lessons, ...copies],
    courses: [...courses, course],
    nextLesson: nextLesson + copies.length,
    nextCourse: nextCourse + 1,
  })
  return id
}

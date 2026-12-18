import type { Lesson } from '@/entities/lesson'
import {
  MOST_DEVICE_ITEMS,
  learnerCourseId,
  learnerLessonId,
  keptName,
  bothLanguages,
  type OwnCourse,
  type LearnerCourseId,
  type CourseTemplate,
  type LearnerCoursesStore,
} from '@/entities/course'

export function createDeviceCourseFrom(
  store: LearnerCoursesStore,
  template: CourseTemplate,
  name: string,
): LearnerCourseId | null {
  const kept = keptName(name)
  const { lessons, courses, nextLesson, nextCourse } = store.getState()
  if (
    !kept ||
    courses.length >= MOST_DEVICE_ITEMS ||
    lessons.length + template.lessons.length > MOST_DEVICE_ITEMS
  )
    return null
  const copies: Lesson[] = template.lessons.map((lesson, at) => {
    const { after: _after, ...rest } = lesson
    return { ...rest, id: learnerLessonId(nextLesson + at) }
  })
  const id = learnerCourseId(nextCourse)
  const course: OwnCourse = {
    id,
    title: bothLanguages(kept),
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

import {
  isDeviceLessonId,
  keptLine,
  keptName,
  keptText,
  type OwnCourse,
  type LearnerCoursesStore,
} from '@/entities/course'

export function saveDeviceCourse(store: LearnerCoursesStore, course: OwnCourse): boolean {
  const { courses, lessons } = store.getState()
  const was = courses.find((each) => each.id === course.id)
  if (!was) return false
  const own = new Set<string>(lessons.map((lesson) => lesson.id))
  const kept: OwnCourse = {
    ...course,
    title: keptText(course.title, keptName) ?? was.title,
    line: keptText(course.line, keptLine) ?? was.line,
    lessons: [...new Set(course.lessons)].filter((id) => !isDeviceLessonId(id) || own.has(id)),
  }
  store.setState({ courses: courses.map((each) => (each.id === course.id ? kept : each)) })
  return true
}

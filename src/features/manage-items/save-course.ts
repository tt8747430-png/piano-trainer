import {
  isOwnLessonId,
  ownLine,
  ownName,
  ownText,
  type OwnCourse,
  type OwnLessonsStore,
} from '@/entities/own-lessons'

export function saveOwnCourse(store: OwnLessonsStore, course: OwnCourse): boolean {
  const { courses, lessons } = store.getState()
  const was = courses.find((each) => each.id === course.id)
  if (!was) return false
  const own = new Set<string>(lessons.map((lesson) => lesson.id))
  const kept: OwnCourse = {
    ...course,
    title: ownText(course.title, ownName) ?? was.title,
    line: ownText(course.line, ownLine) ?? was.line,
    lessons: [...new Set(course.lessons)].filter((id) => !isOwnLessonId(id) || own.has(id)),
  }
  store.setState({ courses: courses.map((each) => (each.id === course.id ? kept : each)) })
  return true
}

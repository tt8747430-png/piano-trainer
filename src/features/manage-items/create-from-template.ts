import {
  MOST_OWN,
  ownCourseId,
  ownLessonId,
  ownName,
  type OwnCourse,
  type OwnCourseId,
  type OwnCourseTemplate,
  type OwnLesson,
  type OwnLessonsStore,
} from '@/entities/own-lessons'
import { localText, type Locale } from '@/shared/i18n'

export function createOwnCourseFrom(
  store: OwnLessonsStore,
  template: OwnCourseTemplate,
  name: string,
  locale: Locale,
): OwnCourseId | null {
  const kept = ownName(name)
  const { lessons, courses, nextLesson, nextCourse } = store.getState()
  if (!kept || courses.length >= MOST_OWN || lessons.length + template.lessons.length > MOST_OWN)
    return null
  const copies: OwnLesson[] = template.lessons.map((lesson, at) => {
    const { after: _after, ...rest } = lesson
    return { ...rest, id: ownLessonId(nextLesson + at) }
  })
  const id = ownCourseId(nextCourse)
  const course: OwnCourse = {
    id,
    title: kept,
    line: localText(template.line, locale),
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

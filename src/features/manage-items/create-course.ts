import {
  MOST_OWN,
  OWN_COURSE_LOOK,
  ownCourseId,
  ownName,
  ownTitle,
  type OwnCourse,
  type OwnCourseId,
  type OwnLessonsStore,
} from '@/entities/own-lessons'

export function createOwnCourse(store: OwnLessonsStore, name: string): OwnCourseId | null {
  const kept = ownName(name)
  const { courses, nextCourse } = store.getState()
  if (!kept || courses.length >= MOST_OWN) return null
  const id = ownCourseId(nextCourse)
  const course: OwnCourse = {
    id,
    title: ownTitle(kept),
    line: ownTitle(''),
    look: OWN_COURSE_LOOK,
    lessons: [],
  }
  store.setState({ courses: [...courses, course], nextCourse: nextCourse + 1 })
  return id
}

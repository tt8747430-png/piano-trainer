import {
  MOST_DEVICE_ITEMS,
  DEFAULT_COURSE_LOOK,
  learnerCourseId,
  keptName,
  bothLanguages,
  type OwnCourse,
  type LearnerCourseId,
  type CoursesStore,
} from '@/entities/course'

export function createCourse(store: CoursesStore, name: string): LearnerCourseId | null {
  const kept = keptName(name)
  const { courses, nextCourse } = store.getState()
  if (!kept || courses.length >= MOST_DEVICE_ITEMS) return null
  const id = learnerCourseId(nextCourse)
  const course: OwnCourse = {
    id,
    title: bothLanguages(kept),
    line: bothLanguages(''),
    look: DEFAULT_COURSE_LOOK,
    lessons: [],
  }
  store.setState({ courses: [...courses, course], nextCourse: nextCourse + 1 })
  return id
}

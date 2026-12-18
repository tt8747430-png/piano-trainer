import {
  MOST_DEVICE_ITEMS,
  DEFAULT_COURSE_LOOK,
  learnerCourseId,
  keptName,
  bothLanguages,
  type OwnCourse,
  type LearnerCourseId,
  type LearnerCoursesStore,
} from '@/entities/course'

export function createDeviceCourse(
  store: LearnerCoursesStore,
  name: string,
): LearnerCourseId | null {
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

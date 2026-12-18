import {
  MOST_OWN,
  OWN_COURSE_LOOK,
  deviceCourseId,
  ownName,
  ownTitle,
  type OwnCourse,
  type DeviceCourseId,
  type DeviceCoursesStore,
} from '@/entities/course'

export function createOwnCourse(store: DeviceCoursesStore, name: string): DeviceCourseId | null {
  const kept = ownName(name)
  const { courses, nextCourse } = store.getState()
  if (!kept || courses.length >= MOST_OWN) return null
  const id = deviceCourseId(nextCourse)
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

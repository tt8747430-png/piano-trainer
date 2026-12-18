import {
  MOST_DEVICE_ITEMS,
  DEFAULT_COURSE_LOOK,
  deviceCourseId,
  keptName,
  bothLanguages,
  type OwnCourse,
  type DeviceCourseId,
  type DeviceCoursesStore,
} from '@/entities/course'

export function createDeviceCourse(store: DeviceCoursesStore, name: string): DeviceCourseId | null {
  const kept = keptName(name)
  const { courses, nextCourse } = store.getState()
  if (!kept || courses.length >= MOST_DEVICE_ITEMS) return null
  const id = deviceCourseId(nextCourse)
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

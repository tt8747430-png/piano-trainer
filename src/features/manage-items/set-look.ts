import type { FolderLook } from '@/entities/library'
import type { OwnCourseId, DeviceCoursesStore } from '@/entities/course'
import { saveOwnCourse } from './save-course'

export function setOwnCourseLook(
  store: DeviceCoursesStore,
  id: OwnCourseId,
  look: FolderLook,
): boolean {
  const course = store.getState().courses.find((each) => each.id === id)
  return course ? saveOwnCourse(store, { ...course, look }) : false
}

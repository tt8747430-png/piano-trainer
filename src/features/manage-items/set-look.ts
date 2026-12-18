import type { FolderLook } from '@/entities/library'
import type { LearnerCoursesStore } from '@/entities/course'
import { saveDeviceCourse } from './save-course'

export function setDeviceCourseLook(
  store: LearnerCoursesStore,
  id: string,
  look: FolderLook,
): boolean {
  const course = store.getState().courses.find((each) => each.id === id)
  return course ? saveDeviceCourse(store, { ...course, look }) : false
}

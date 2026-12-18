import type { FolderLook } from '@/entities/library'
import type { DeviceCoursesStore } from '@/entities/course'
import { saveOwnCourse } from './save-course'

export function setOwnCourseLook(store: DeviceCoursesStore, id: string, look: FolderLook): boolean {
  const course = store.getState().courses.find((each) => each.id === id)
  return course ? saveOwnCourse(store, { ...course, look }) : false
}

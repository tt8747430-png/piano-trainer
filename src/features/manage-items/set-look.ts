import type { FolderLook } from '@/entities/library'
import type { CoursesStore } from '@/entities/course'
import { saveCourse } from './save-course'

export function setCourseLook(store: CoursesStore, id: string, look: FolderLook): boolean {
  const course = store.getState().courses.find((each) => each.id === id)
  return course ? saveCourse(store, { ...course, look }) : false
}

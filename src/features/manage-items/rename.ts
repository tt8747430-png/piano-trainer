import {
  ownName,
  ownTitle,
  type OwnCourseId,
  type OwnLessonId,
  type DeviceCoursesStore,
} from '@/entities/course'
import { saveOwnLesson } from './save-lesson'
import { saveOwnCourse } from './save-course'

export function renameOwnLesson(store: DeviceCoursesStore, id: OwnLessonId, name: string): boolean {
  const kept = ownName(name)
  const lesson = store.getState().lessons.find((each) => each.id === id)
  if (!kept || !lesson) return false
  return saveOwnLesson(store, { ...lesson, title: ownTitle(kept) })
}

export function renameOwnCourse(store: DeviceCoursesStore, id: OwnCourseId, name: string): boolean {
  const kept = ownName(name)
  const course = store.getState().courses.find((each) => each.id === id)
  return kept && course ? saveOwnCourse(store, { ...course, title: ownTitle(kept) }) : false
}

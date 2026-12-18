import { keptName, bothLanguages, type LearnerCoursesStore } from '@/entities/course'
import { saveDeviceLesson } from './save-lesson'
import { saveDeviceCourse } from './save-course'

export function renameDeviceLesson(store: LearnerCoursesStore, id: string, name: string): boolean {
  const kept = keptName(name)
  const lesson = store.getState().lessons.find((each) => each.id === id)
  if (!kept || !lesson) return false
  return saveDeviceLesson(store, { ...lesson, title: bothLanguages(kept) })
}

export function renameDeviceCourse(store: LearnerCoursesStore, id: string, name: string): boolean {
  const kept = keptName(name)
  const course = store.getState().courses.find((each) => each.id === id)
  return kept && course ? saveDeviceCourse(store, { ...course, title: bothLanguages(kept) }) : false
}

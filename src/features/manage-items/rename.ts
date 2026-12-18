import { keptName, bothLanguages, type CoursesStore } from '@/entities/course'
import { saveLesson } from './save-lesson'
import { saveCourse } from './save-course'

export function renameLesson(store: CoursesStore, id: string, name: string): boolean {
  const kept = keptName(name)
  const lesson = store.getState().lessons.find((each) => each.id === id)
  if (!kept || !lesson) return false
  return saveLesson(store, { ...lesson, title: bothLanguages(kept) })
}

export function renameCourse(store: CoursesStore, id: string, name: string): boolean {
  const kept = keptName(name)
  const course = store.getState().courses.find((each) => each.id === id)
  return kept && course ? saveCourse(store, { ...course, title: bothLanguages(kept) }) : false
}

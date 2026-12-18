import type { Lesson } from '@/entities/lesson'
import { type LearnerCoursesStore } from '@/entities/course'

export function saveDeviceLesson(store: LearnerCoursesStore, lesson: Lesson): boolean {
  const { lessons } = store.getState()
  if (!lessons.some((each) => each.id === lesson.id)) return false
  store.setState({ lessons: lessons.map((each) => (each.id === lesson.id ? lesson : each)) })
  return true
}

import type { Lesson } from '@/entities/lesson'
import { blankLesson } from '@/entities/lesson'
import {
  MOST_DEVICE_ITEMS,
  learnerLessonId,
  keptName,
  bothLanguages,
  type LearnerLessonId,
  type LearnerCoursesStore,
} from '@/entities/course'

export function createDeviceLesson(
  store: LearnerCoursesStore,
  name: string,
): LearnerLessonId | null {
  const kept = keptName(name)
  const { lessons, nextLesson } = store.getState()
  if (!kept || lessons.length >= MOST_DEVICE_ITEMS) return null
  const id = learnerLessonId(nextLesson)
  const lesson: Lesson = { ...blankLesson(id), id, title: bothLanguages(kept) }
  store.setState({ lessons: [...lessons, lesson], nextLesson: nextLesson + 1 })
  return id
}

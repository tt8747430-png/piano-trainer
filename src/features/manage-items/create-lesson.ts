import type { Lesson } from '@/entities/lesson'
import { blankLesson } from '@/entities/lesson'
import {
  MOST_OWN,
  deviceLessonId,
  ownName,
  ownTitle,
  type DeviceLessonId,
  type DeviceCoursesStore,
} from '@/entities/course'

export function createOwnLesson(store: DeviceCoursesStore, name: string): DeviceLessonId | null {
  const kept = ownName(name)
  const { lessons, nextLesson } = store.getState()
  if (!kept || lessons.length >= MOST_OWN) return null
  const id = deviceLessonId(nextLesson)
  const lesson: Lesson = { ...blankLesson(id), id, title: ownTitle(kept) }
  store.setState({ lessons: [...lessons, lesson], nextLesson: nextLesson + 1 })
  return id
}

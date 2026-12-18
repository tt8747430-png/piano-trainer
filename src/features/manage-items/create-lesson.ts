import type { Lesson } from '@/entities/lesson'
import { blankLesson } from '@/entities/lesson'
import {
  MOST_DEVICE_ITEMS,
  deviceLessonId,
  keptName,
  bothLanguages,
  type DeviceLessonId,
  type DeviceCoursesStore,
} from '@/entities/course'

export function createDeviceLesson(store: DeviceCoursesStore, name: string): DeviceLessonId | null {
  const kept = keptName(name)
  const { lessons, nextLesson } = store.getState()
  if (!kept || lessons.length >= MOST_DEVICE_ITEMS) return null
  const id = deviceLessonId(nextLesson)
  const lesson: Lesson = { ...blankLesson(id), id, title: bothLanguages(kept) }
  store.setState({ lessons: [...lessons, lesson], nextLesson: nextLesson + 1 })
  return id
}

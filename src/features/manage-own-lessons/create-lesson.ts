import { blankLesson } from '@/entities/lesson'
import {
  MOST_OWN,
  ownLessonId,
  ownName,
  ownTitle,
  type OwnLesson,
  type OwnLessonId,
  type OwnLessonsStore,
} from '@/entities/own-lessons'

export function createOwnLesson(store: OwnLessonsStore, name: string): OwnLessonId | null {
  const kept = ownName(name)
  const { lessons, nextLesson } = store.getState()
  if (!kept || lessons.length >= MOST_OWN) return null
  const id = ownLessonId(nextLesson)
  const lesson: OwnLesson = { ...blankLesson(id), id, title: ownTitle(kept) }
  store.setState({ lessons: [...lessons, lesson], nextLesson: nextLesson + 1 })
  return id
}

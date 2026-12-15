import { useMemo } from 'react'
import { examplesRead, lessonTexts, updatesLesson, type Lesson } from '@/entities/lesson'
import { useContentDraft, type DraftSpec } from './use-content-draft'

const filled = (lesson: Lesson) =>
  lessonTexts(lesson).every(({ text }) => text.en.trim() !== '' && text.ru.trim() !== '') &&
  examplesRead(lesson)

export function useLessonDraft(lesson: Lesson, id: string) {
  const spec = useMemo<DraftSpec<Lesson>>(
    () => ({
      kind: 'lesson',
      id,
      read: (body) => (updatesLesson(lesson.id, body) ? body : undefined),
      publishable: filled,
      write: (value) => ({ body: value, meta: { title: value.title } }),
      fallback: lesson,
    }),
    [lesson, id],
  )
  return useContentDraft(spec)
}

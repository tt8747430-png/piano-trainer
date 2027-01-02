import { useMemo } from 'react'
import {
  cellsTranslated,
  examplesRead,
  parseLesson,
  parseLessonDraft,
  type Lesson,
} from '@/entities/lesson'
import { readParsed, useContentDraft, type DraftSpec } from './use-content-draft'

const filled = (lesson: Lesson) =>
  parseLesson(lesson.id, lesson).ok && cellsTranslated(lesson.sections) && examplesRead(lesson)

export function useLessonDraft(lesson: Lesson, id: string) {
  const spec = useMemo<DraftSpec<Lesson>>(
    () => ({
      kind: 'lesson',
      id,
      read: (body) => readParsed(parseLessonDraft(lesson.id, body)),
      publishable: filled,
      write: (value) => ({ body: value, meta: { title: value.title } }),
      fallback: lesson,
    }),
    [lesson, id],
  )
  return useContentDraft(spec)
}

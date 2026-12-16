import { useMemo } from 'react'
import { parseJourneyDraft, type Journey } from '@/entities/lesson'
import { readParsed, useContentDraft, type DraftSpec } from './use-content-draft'

const written = ({ en, ru }: { en: string; ru: string }) => en.trim() !== '' && ru.trim() !== ''

export function useJourneyDraft(journey: Journey) {
  const spec = useMemo<DraftSpec<Journey>>(
    () => ({
      kind: 'journey',
      id: journey.id,
      read: (body) => readParsed(parseJourneyDraft(journey.id, body)),
      publishable: (value) =>
        written(value.title) &&
        written(value.goal) &&
        value.chapters.every((chapter) => written(chapter.title)),
      write: (value) => ({ body: value, meta: { title: value.title } }),
      fallback: journey,
    }),
    [journey],
  )
  return useContentDraft(spec)
}

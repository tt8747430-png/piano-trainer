import { useCallback } from 'react'
import { writtenTitle } from '@/shared/i18n'
import type { DraftListing } from '@/shared/api/content-editing'
import { createVisitMemory, useLoaded } from '@/shared/lib'
import { useContentEditing } from '@/shared/lib/content-editing'
import type { Locale } from '@piano/ui/lib'
import { lessonAddress } from './lesson-address'

const VISITS = createVisitMemory<readonly DraftListing[]>()

export interface UnpublishedLessons {
  readonly ids: readonly string[]
  nameOf(lessonId: string): string
}

export function useUnpublishedLessons(locale: Locale, course?: string): UnpublishedLessons {
  const editing = useContentEditing()
  const load = useCallback(() => editing.drafts(), [editing])
  const { loaded } = useLoaded(load, { memory: VISITS, source: editing })
  const drafts = loaded.kind === 'ready' ? loaded.value.filter(({ kind }) => kind === 'lesson') : []
  const home = lessonAddress('', course)
  return {
    ids: drafts.flatMap(({ id, published }) => {
      const lessonId = id.slice(home.length)
      return !published && id.startsWith(home) && !lessonId.includes('/') ? [lessonId] : []
    }),
    nameOf: (lessonId) => {
      if (loaded.kind === 'loading') return ''
      const draft = drafts.find(({ id }) => id === lessonAddress(lessonId, course))
      return writtenTitle(draft?.title, locale) || lessonId
    },
  }
}

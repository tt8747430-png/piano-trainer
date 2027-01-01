import { useCallback } from 'react'
import { writtenTitle } from '@/shared/i18n'
import type { DraftListing } from '@/shared/api/content-editing'
import { createVisitMemory, useLoaded } from '@/shared/lib'
import { useContentEditing } from '@/shared/lib/content-editing'
import type { Locale } from '@piano/ui/lib'
import { lessonAddress } from './lesson-address'

const VISITS = createVisitMemory<readonly DraftListing[]>()

export function useUnpublishedNames(locale: Locale, course?: string): (lessonId: string) => string {
  const editing = useContentEditing()
  const load = useCallback(() => editing.drafts(), [editing])
  const { loaded } = useLoaded(load, { memory: VISITS, source: editing })
  return (lessonId) => {
    if (loaded.kind === 'loading') return ''
    const address = lessonAddress(lessonId, course)
    const draft =
      loaded.kind === 'ready'
        ? loaded.value.find(({ kind, id }) => kind === 'lesson' && id === address)
        : undefined
    return writtenTitle(draft?.title, locale) || lessonId
  }
}

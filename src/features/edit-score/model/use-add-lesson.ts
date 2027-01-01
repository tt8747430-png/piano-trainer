import { useCallback } from 'react'
import { blankLesson } from '@/entities/lesson'
import { inLocale } from '@/shared/i18n'
import type { NetResult } from '@/shared/api/network'
import { useContentEditing } from '@/shared/lib/content-editing'
import type { Locale } from '@piano/ui/lib'
import { createNamed } from '../create-named'
import { lessonAddress } from './lesson-address'

export function useAddLesson(locale: Locale, course?: string) {
  const editing = useContentEditing()
  return useCallback(
    (name: string, taken: readonly string[]): Promise<NetResult<string>> =>
      createNamed(editing, {
        kind: 'lesson',
        name,
        fallback: 'lesson',
        taken: (id) => taken.includes(id),
        address: (id) => lessonAddress(id, course),
        draft: (id) => {
          const blank = blankLesson(id)
          const title = inLocale(blank.title, locale, name.trim())
          return { body: { ...blank, title }, meta: { title } }
        },
      }),
    [editing, locale, course],
  )
}

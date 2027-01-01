import { useCallback } from 'react'
import type { CourseRecord } from '@/entities/course'
import type { Stage } from '@/entities/step'
import { inLocale } from '@/shared/i18n'
import type { NetResult } from '@/shared/api/network'
import { useContentEditing } from '@/shared/lib/content-editing'
import type { Locale } from '@piano/ui/lib'
import { createNamed } from '../create-named'

export interface NewCourse {
  readonly name: string
  readonly shelf: string
  readonly stage: Stage
  readonly weeks: number
}

export function useCreateCourse(locale: Locale) {
  const editing = useContentEditing()
  return useCallback(
    (
      { name, shelf, stage, weeks }: NewCourse,
      taken: readonly string[],
    ): Promise<NetResult<string>> =>
      createNamed(editing, {
        kind: 'course',
        name,
        fallback: 'course',
        taken: (id) => taken.includes(id),
        draft: (id) => {
          const record: CourseRecord = {
            id,
            title: inLocale({ en: '', ru: '' }, locale, name.trim()),
            line: { en: '', ru: '' },
            summary: { en: '', ru: '' },
            lessons: [],
            shelf,
            stage,
            weeks,
          }
          return { body: record, meta: { title: record.title } }
        },
      }),
    [editing, locale],
  )
}

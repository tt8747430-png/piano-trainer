import { useCallback } from 'react'
import { type CourseRecord, type Shelf } from '@/entities/course'
import type { Stage } from '@/entities/step'
import type { NetResult } from '@/shared/api/network'
import { useContentEditing } from '@/shared/lib/content-editing'
import { slug } from '@/shared/lib'

export interface NewCourse {
  readonly name: string
  readonly shelf: Shelf
  readonly stage: Stage
  readonly weeks: number
}

export function useCreateCourse() {
  const editing = useContentEditing()
  return useCallback(
    async (
      { name, shelf, stage, weeks }: NewCourse,
      taken: readonly string[],
    ): Promise<NetResult<string>> => {
      const id = slug(name, taken, 'course')
      const record: CourseRecord = {
        id,
        title: { en: name.trim(), ru: '' },
        summary: { en: '', ru: '' },
        lessons: [],
        shelf,
        stage,
        weeks,
      }
      const made = await editing.create('course', id, {
        body: record,
        meta: { title: record.title },
      })
      return made.ok ? { ok: true, value: id } : made
    },
    [editing],
  )
}

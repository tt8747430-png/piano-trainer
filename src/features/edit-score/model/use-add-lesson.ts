import { useCallback } from 'react'
import { blankLesson } from '@/entities/lesson'
import type { NetResult } from '@/shared/api/network'
import { useContentEditing } from '@/shared/lib/content-editing'
import { createNamed } from '../create-named'

export function useAddLesson(course?: string) {
  const editing = useContentEditing()
  return useCallback(
    (name: string, taken: readonly string[]): Promise<NetResult<string>> =>
      createNamed(editing, {
        kind: 'lesson',
        name,
        fallback: 'lesson',
        taken: (id) => taken.includes(id),
        address: (id) => (course ? `${course}/${id}` : id),
        draft: (id) => {
          const lesson = blankLesson(id, name.trim())
          return { body: lesson, meta: { title: lesson.title } }
        },
      }),
    [editing, course],
  )
}

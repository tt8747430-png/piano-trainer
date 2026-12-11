import { useCallback } from 'react'
import { blankLesson } from '@/entities/lesson'
import type { NetResult } from '@/shared/api/network'
import { useContentEditing } from '@/shared/lib/content-editing'
import { slug } from '@/shared/lib'

export function useAddLesson(course?: string) {
  const editing = useContentEditing()
  return useCallback(
    async (name: string, taken: readonly string[]): Promise<NetResult<string>> => {
      const id = slug(name, taken, 'lesson')
      const lesson = blankLesson(id, name.trim())
      const made = await editing.create('lesson', course ? `${course}/${id}` : id, {
        body: lesson,
        meta: { title: lesson.title },
      })
      return made.ok ? { ok: true, value: id } : made
    },
    [editing, course],
  )
}

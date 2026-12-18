import { useCallback } from 'react'
import { blankProgression, catalogProgressionItems } from '@/entities/progression-library'
import type { NetResult } from '@/shared/api/network'
import { useContentEditing } from '@/shared/lib/content-editing'
import { slug } from '@/shared/lib'

export function useCreateProgression() {
  const editing = useContentEditing()
  return useCallback(
    async (name: string): Promise<NetResult<string>> => {
      const taken = catalogProgressionItems().map((each) => each.id)
      const id = slug(name, [...taken, 'new', 'line'], 'progression')
      const progression = blankProgression(id, name.trim())
      const made = await editing.create('progression', id, {
        body: progression,
        meta: { title: progression.name },
      })
      return made.ok ? { ok: true, value: id } : made
    },
    [editing],
  )
}

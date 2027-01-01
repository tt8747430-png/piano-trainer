import { useCallback } from 'react'
import { blankProgression, catalogProgressionItems } from '@/entities/progression-library'
import type { NetResult } from '@/shared/api/network'
import { useContentEditing } from '@/shared/lib/content-editing'
import { createNamed } from '../create-named'

const PAGE_ADDRESSES = ['new', 'line']

export function useCreateProgression() {
  const editing = useContentEditing()
  return useCallback(
    (name: string): Promise<NetResult<string>> =>
      createNamed(editing, {
        kind: 'progression',
        name,
        fallback: 'progression',
        taken: (id) =>
          PAGE_ADDRESSES.includes(id) || catalogProgressionItems().some((each) => each.id === id),
        draft: (id) => {
          const progression = blankProgression(id, name.trim())
          return { body: progression, meta: { title: progression.name } }
        },
      }),
    [editing],
  )
}

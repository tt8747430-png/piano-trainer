import { useMemo } from 'react'
import {
  isProgressionDraft,
  readsAsProgression,
  type LibraryProgression,
} from '@/entities/progression-library'
import { useContentDraft, type DraftSpec } from './use-content-draft'

export function useProgressionDraft(progression: LibraryProgression) {
  const spec = useMemo<DraftSpec<LibraryProgression>>(
    () => ({
      kind: 'progression',
      id: progression.id,
      read: (body) => (isProgressionDraft(progression.id, body) ? body : undefined),
      publishable: (value) => readsAsProgression(progression.id, value),
      write: (value) => ({ body: value, meta: { title: value.name } }),
      fallback: progression,
    }),
    [progression],
  )
  return useContentDraft(spec)
}

import { useMemo } from 'react'
import {
  parseProgression,
  parseProgressionDraft,
  type CatalogProgression,
} from '@/entities/progression-library'
import { readParsed, useContentDraft, type DraftSpec } from './use-content-draft'

export function useProgressionDraft(progression: CatalogProgression) {
  const spec = useMemo<DraftSpec<CatalogProgression>>(
    () => ({
      kind: 'progression',
      id: progression.id,
      read: (body) => readParsed(parseProgressionDraft(progression.id, body)),
      publishable: (value) => parseProgression(progression.id, value).ok,
      write: (value) => ({ body: value, meta: { title: value.name } }),
      fallback: progression,
    }),
    [progression],
  )
  return useContentDraft(spec)
}

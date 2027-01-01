import type { ContentEditingPort } from '@/shared/api/content-editing'
import type { ContentSourcesPort, TextKind } from '@/shared/api/content-sources'
import type { NetResult } from '@/shared/api/network'
import type { Catalogs } from '@/shared/lib/content-source'
import { firstDifference } from './first-difference'
import { compileText, decompileText } from './text-kinds'

export const TEXT_UNREADABLE = 'unreadable'

export interface KeptText {
  readonly source: string
  readonly rev: number | null
  readonly catalogs: Catalogs
  readonly stored: boolean
}

export async function openText(
  editing: ContentEditingPort,
  sources: ContentSourcesPort,
  kind: TextKind,
  id: string,
): Promise<NetResult<KeptText>> {
  const found = await sources.open(kind, id)
  if (!found.ok) return found
  const draft = await editing.draft(kind, id)
  if (!draft.ok) return draft
  const body = draft.value
    ? ({ ok: true, value: draft.value.body } as const)
    : found.value
      ? null
      : await editing.published(kind, id)
  if (body && !body.ok) return body
  if (found.value) {
    const asStored = { ok: true, value: { ...found.value, stored: true } } as const
    if (!body) return asStored
    const compiled = compileText(kind, found.value.source, found.value.catalogs)
    if (!compiled.ok || !firstDifference(body.value, compiled.value)) return asStored
    const published = await editing.published(kind, id)
    if (!published.ok || firstDifference(published.value, compiled.value)) return asStored
  }
  const written = decompileText(kind, id, body?.value)
  if (!written.ok) return { ok: false, reason: 'failed', code: TEXT_UNREADABLE }
  return {
    ok: true,
    value: {
      source: written.value.source,
      rev: found.value?.rev ?? null,
      catalogs: { ru: written.value.catalog },
      stored: false,
    },
  }
}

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
  readonly follows: readonly string[]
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
  const stamps = draft.value ? [draft.value.updatedAt] : []
  const body = draft.value
    ? ({ ok: true, value: draft.value.body } as const)
    : found.value
      ? null
      : await editing.published(kind, id)
  if (body && !body.ok) return body
  const text = found.value
  if (text) {
    const asStored = (follows: readonly string[]) =>
      ({ ok: true, value: { ...text, stored: true, follows } }) as const
    if (!body) return asStored([])
    const compiled = compileText(kind, text.source, text.catalogs)
    if (compiled.ok && !firstDifference(body.value, compiled.value)) return asStored(stamps)
    if (!compiled.ok) return asStored([])
    const published = await editing.published(kind, id)
    if (!published.ok || firstDifference(published.value, compiled.value)) return asStored([])
  }
  const written = decompileText(kind, id, body?.value)
  if (!written.ok) return { ok: false, reason: 'failed', code: TEXT_UNREADABLE }
  return {
    ok: true,
    value: {
      source: written.value.source,
      rev: text?.rev ?? null,
      catalogs: { ru: written.value.catalog },
      stored: false,
      follows: stamps,
    },
  }
}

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
  readonly published: boolean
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
  const live = await editing.published(kind, id)
  if (!live.ok && (live.reason !== 'refused' || (!found.value && !draft.value))) return live
  const stamps = draft.value ? [draft.value.updatedAt] : []
  const text = found.value
  if (text) {
    const compiled = compileText(kind, text.source, text.catalogs)
    const holds = (body: unknown) => compiled.ok && !firstDifference(body, compiled.value)
    const published = live.ok && holds(live.value)
    const followed = !draft.value || holds(draft.value.body)
    if (followed || !published)
      return {
        ok: true,
        value: { ...text, stored: true, published, follows: followed ? stamps : [] },
      }
  }
  const body = draft.value ? draft.value.body : live.ok ? live.value : undefined
  const written = decompileText(kind, id, body)
  if (!written.ok) return { ok: false, reason: 'failed', code: TEXT_UNREADABLE }
  return {
    ok: true,
    value: {
      source: written.value.source,
      rev: text?.rev ?? null,
      catalogs: { ru: written.value.catalog },
      stored: false,
      published: !draft.value,
      follows: stamps,
    },
  }
}

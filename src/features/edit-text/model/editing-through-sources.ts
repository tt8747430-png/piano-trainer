import type { ContentKind } from '@/shared/api/content'
import type { ContentEditingPort } from '@/shared/api/content-editing'
import type { ContentSourcesPort } from '@/shared/api/content-sources'
import type { NetResult } from '@/shared/api/network'
import { rememberedOf } from '@/shared/lib/content-source'
import { firstDifference } from './first-difference'
import { compileText, decompileText } from './text-kinds'

export const SOURCE_UNPUBLISHED = 'source-unpublished'
export const SOURCE_UNWRITABLE = 'source-unwritable'

const THROUGH_SOURCES = ['lesson', 'course'] as const
type SourcedKind = (typeof THROUGH_SOURCES)[number]

const isSourced = (kind: ContentKind): kind is SourcedKind =>
  THROUGH_SOURCES.some((each) => each === kind)

const refused = (code: string): NetResult<never> => ({ ok: false, reason: 'refused', code })

const OK: NetResult<void> = { ok: true, value: undefined }

export function editingThroughSources(
  editing: ContentEditingPort,
  sources: ContentSourcesPort,
): ContentEditingPort {
  async function keptSource(
    kind: SourcedKind,
    id: string,
  ): Promise<NetResult<{ readonly rev: number; readonly body: unknown } | null>> {
    const kept = await sources.open(kind, id)
    if (!kept.ok) return kept
    if (kept.value === null) return { ok: true, value: null }
    const compiled = compileText(kind, kept.value.source, kept.value.catalogs)
    return {
      ok: true,
      value: { rev: kept.value.rev, body: compiled.ok ? compiled.value : undefined },
    }
  }

  async function standsFor(kind: SourcedKind, id: string): Promise<NetResult<number | null>> {
    const kept = await keptSource(kind, id)
    if (!kept.ok) return kept
    if (kept.value === null) return { ok: true, value: null }
    const current = await editing.published(kind, id)
    if (!current.ok) return current
    if (kept.value.body === undefined || firstDifference(current.value, kept.value.body))
      return refused(SOURCE_UNPUBLISHED)
    return { ok: true, value: kept.value.rev }
  }

  async function writeSource(
    kind: SourcedKind,
    id: string,
    body: unknown,
    rev: number | null,
  ): Promise<NetResult<void>> {
    const written = decompileText(kind, id, body)
    if (!written.ok) return refused(SOURCE_UNWRITABLE)
    const { source, catalog } = written.value
    const compiled = compileText(kind, source, { ru: catalog })
    if (!compiled.ok || firstDifference(body, compiled.value)) return refused(SOURCE_UNWRITABLE)
    const saved = await sources.save(kind, id, { source, rev, catalogs: { ru: catalog } })
    if (!saved.ok) return saved
    await sources.remember('ru', rememberedOf(catalog))
    return OK
  }

  async function sourceFirst(kind: SourcedKind, id: string): Promise<NetResult<void>> {
    const draft = await editing.draft(kind, id)
    if (!draft.ok || draft.value === null) return draft.ok ? OK : draft
    const kept = await keptSource(kind, id)
    if (!kept.ok) return kept
    if (kept.value !== null && !firstDifference(draft.value.body, kept.value.body)) return OK
    const rev = await standsFor(kind, id)
    if (!rev.ok) return rev
    return writeSource(kind, id, draft.value.body, rev.value)
  }

  return {
    ...editing,
    async publish(kind, id) {
      if (!isSourced(kind)) return editing.publish(kind, id)
      const written = await sourceFirst(kind, id)
      return written.ok ? editing.publish(kind, id) : written
    },
    async restore(kind, id, version) {
      if (!isSourced(kind)) return editing.restore(kind, id, version)
      const rev = await standsFor(kind, id)
      if (!rev.ok) return rev
      const restored = await editing.restore(kind, id, version)
      if (!restored.ok) return restored
      const body = await editing.published(kind, id)
      return body.ok ? writeSource(kind, id, body.value, rev.value) : body
    },
  }
}

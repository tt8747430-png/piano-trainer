import type { ContentKind } from '@/shared/api/content'
import {
  LISTED_UNPUBLISHED,
  SOURCE_UNPUBLISHED,
  SOURCE_UNWRITABLE,
  type ContentEditingPort,
} from '@/shared/api/content-editing'
import type { ContentSourcesPort } from '@/shared/api/content-sources'
import type { NetResult } from '@/shared/api/network'
import { rememberedOf } from '@/shared/lib/content-source'
import { firstDifference } from './first-difference'
import { isList, listedItems } from './listed-items'
import { compileText, decompileText } from './text-kinds'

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
  ): Promise<NetResult<number>> {
    const written = decompileText(kind, id, body)
    if (!written.ok) return refused(SOURCE_UNWRITABLE)
    const { source, catalog } = written.value
    const compiled = compileText(kind, source, { ru: catalog })
    if (!compiled.ok || firstDifference(body, compiled.value)) return refused(SOURCE_UNWRITABLE)
    const saved = await sources.save(kind, id, { source, rev, catalogs: { ru: catalog } })
    if (!saved.ok) return saved
    await sources.remember('ru', rememberedOf(catalog))
    return saved
  }

  async function sourceFirst(
    kind: SourcedKind,
    id: string,
  ): Promise<NetResult<number | undefined>> {
    const draft = await editing.draft(kind, id)
    if (!draft.ok || draft.value === null) return draft.ok ? { ok: true, value: undefined } : draft
    const kept = await keptSource(kind, id)
    if (!kept.ok) return kept
    if (kept.value !== null && !firstDifference(draft.value.body, kept.value.body))
      return { ok: true, value: kept.value.rev }
    const rev = await standsFor(kind, id)
    if (!rev.ok) return rev
    return writeSource(kind, id, draft.value.body, rev.value)
  }

  async function listsPublished(kind: ContentKind, id: string): Promise<NetResult<void>> {
    if (!isList(kind)) return OK
    const draft = await editing.draft(kind, id)
    if (!draft.ok) return draft
    const listed = draft.value === null ? [] : listedItems(kind, id, draft.value.body)
    if (listed.length === 0) return OK
    const drafts = await editing.drafts()
    if (!drafts.ok) return drafts
    const waiting = drafts.value.filter((each) => !each.published)
    return listed.some((item) =>
      waiting.some((each) => each.kind === item.kind && each.id === item.id),
    )
      ? refused(LISTED_UNPUBLISHED)
      : OK
  }

  return {
    ...editing,
    async publish(kind, id) {
      const listed = await listsPublished(kind, id)
      if (!listed.ok) return listed
      if (!isSourced(kind)) return editing.publish(kind, id)
      const written = await sourceFirst(kind, id)
      return written.ok ? editing.publish(kind, id, written.value) : written
    },
    async restore(kind, id, version) {
      if (!isSourced(kind)) return editing.restore(kind, id, version)
      const rev = await standsFor(kind, id)
      if (!rev.ok) return rev
      const restored = await editing.restore(kind, id, version, rev.value ?? undefined)
      if (!restored.ok) return restored
      const body = await editing.published(kind, id)
      if (!body.ok) return body
      const written = await writeSource(kind, id, body.value, rev.value)
      return written.ok ? OK : written
    },
  }
}

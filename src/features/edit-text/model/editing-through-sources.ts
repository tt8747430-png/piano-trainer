import type { ContentKind } from '@/shared/api/content'
import {
  DRAFT_CHANGED,
  followsDraft,
  LISTED_UNPUBLISHED,
  SOURCE_UNPUBLISHED,
  SOURCE_UNWRITABLE,
  type ContentEditingPort,
  type PublishedSource,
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

  function sourceOf(
    kind: SourcedKind,
    id: string,
    body: unknown,
    rev: number | null,
  ): NetResult<PublishedSource> {
    const written = decompileText(kind, id, body)
    if (!written.ok) return refused(SOURCE_UNWRITABLE)
    const { source, catalog } = written.value
    const catalogs = { ru: catalog }
    const compiled = compileText(kind, source, catalogs)
    if (!compiled.ok || firstDifference(body, compiled.value)) return refused(SOURCE_UNWRITABLE)
    return { ok: true, value: { rev, text: { source, catalogs } } }
  }

  async function sourceOfDraft(
    kind: SourcedKind,
    id: string,
    body: unknown,
  ): Promise<NetResult<PublishedSource>> {
    const kept = await keptSource(kind, id)
    if (!kept.ok) return kept
    if (kept.value !== null && !firstDifference(body, kept.value.body))
      return { ok: true, value: { rev: kept.value.rev } }
    const rev = await standsFor(kind, id)
    return rev.ok ? sourceOf(kind, id, body, rev.value) : rev
  }

  const remember = ({ text }: PublishedSource) =>
    text ? sources.remember('ru', rememberedOf(text.catalogs.ru)) : undefined

  async function listsPublished(
    kind: ContentKind,
    id: string,
    body: () => Promise<NetResult<unknown>>,
  ): Promise<NetResult<void>> {
    if (!isList(kind)) return OK
    const list = await body()
    if (!list.ok) return list
    const listed = listedItems(kind, id, list.value)
    if (listed.ids.length === 0) return OK
    const published = await editing.publishedAmong(listed.kind, listed.ids)
    if (!published.ok) return published
    return listed.ids.every((each) => published.value.includes(each))
      ? OK
      : refused(LISTED_UNPUBLISHED)
  }

  async function draftBody(kind: ContentKind, id: string): Promise<NetResult<unknown>> {
    const draft = await editing.draft(kind, id)
    return draft.ok ? { ok: true, value: draft.value?.body } : draft
  }

  return {
    ...editing,
    async publish(kind, id, publishing) {
      const listed = await listsPublished(kind, id, () => draftBody(kind, id))
      if (!listed.ok) return listed
      if (!isSourced(kind)) return editing.publish(kind, id, publishing)
      const draft = await editing.draft(kind, id)
      if (!draft.ok) return draft
      if (draft.value === null) return editing.publish(kind, id, publishing)
      if (!followsDraft(draft.value.updatedAt, publishing.after)) return refused(DRAFT_CHANGED)
      const source = await sourceOfDraft(kind, id, draft.value.body)
      if (!source.ok) return source
      const published = await editing.publish(kind, id, {
        after: [draft.value.updatedAt],
        source: source.value,
      })
      if (published.ok) await remember(source.value)
      return published
    },
    async restore(kind, id, version) {
      const listed = await listsPublished(kind, id, () => editing.kept(kind, id, version))
      if (!listed.ok) return listed
      if (!isSourced(kind)) return editing.restore(kind, id, version)
      const rev = await standsFor(kind, id)
      if (!rev.ok) return rev
      const body = await editing.kept(kind, id, version)
      if (!body.ok) return body
      const source = sourceOf(kind, id, body.value, rev.value)
      if (!source.ok) return source
      const restored = await editing.restore(kind, id, version, source.value)
      if (restored.ok) await remember(source.value)
      return restored
    },
  }
}

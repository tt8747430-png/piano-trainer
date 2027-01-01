import { DRAFTED_KINDS, type ContentEditingPort } from '@/shared/api/content-editing'
import type { ContentSourcesPort } from '@/shared/api/content-sources'
import type { Catalogs } from '@/shared/lib/content-source'
import { editingThroughSources } from '../model/editing-through-sources'

const ok = <T>(value: T) => ({ ok: true as const, value })
const missing = { ok: false as const, reason: 'refused' as const }

export function fakeServer() {
  const items = new Map<string, unknown>()
  const drafts = new Map<string, unknown>()
  const versions = new Map<string, unknown>()
  const kept = new Map<string, { source: string; rev: number; catalogs: Catalogs }>()
  const remembered: string[] = []
  const key = (kind: string, id: string) => `${kind} ${id}`
  const publish = (kind: string, id: string, body: unknown) => {
    const version = `v${versions.size + 1}`
    items.set(key(kind, id), body)
    versions.set(`${key(kind, id)} ${version}`, body)
    return version
  }
  const editing: ContentEditingPort = {
    published: async (kind, id) =>
      items.has(key(kind, id)) ? ok(items.get(key(kind, id))) : missing,
    create: async () => ok(undefined),
    drafts: async () =>
      ok(
        DRAFTED_KINDS.flatMap((kind) =>
          [...drafts.keys()]
            .filter((each) => each.startsWith(key(kind, '')))
            .map((each) => ({
              kind,
              id: each.slice(key(kind, '').length),
              title: undefined,
              updatedAt: '',
              published: items.has(each),
            })),
        ),
      ),
    draft: async (kind, id) => {
      const body = drafts.get(key(kind, id))
      return ok(body === undefined ? null : { body, meta: {}, updatedAt: '' })
    },
    saveDraft: async (kind, id, { body }) => {
      drafts.set(key(kind, id), body)
      return ok(undefined)
    },
    discardDraft: async () => ok(undefined),
    publish: async (kind, id) => {
      const body = drafts.get(key(kind, id))
      if (body === undefined) return missing
      drafts.delete(key(kind, id))
      return ok(publish(kind, id, body))
    },
    versions: async () => ok([]),
    restore: async (kind, id, version) => {
      items.set(key(kind, id), versions.get(`${key(kind, id)} ${version}`))
      return ok(undefined)
    },
    unpublish: async () => ok(undefined),
    remove: async () => ok(undefined),
  }
  const sources: ContentSourcesPort = {
    list: async () => ok([]),
    open: async (kind, id) => ok(kept.get(key(kind, id)) ?? null),
    save: async (kind, id, { source, rev, catalogs }) => {
      const was = kept.get(key(kind, id))
      if ((was?.rev ?? null) !== rev) return { ok: false, reason: 'refused', code: 'changed' }
      const next = (rev ?? 0) + 1
      kept.set(key(kind, id), { source, rev: next, catalogs })
      return ok(next)
    },
    memory: async () => ok([]),
    remember: async (_, entries) => {
      remembered.push(...entries.map(({ src }) => src))
      return ok(undefined)
    },
  }
  return {
    items,
    drafts,
    kept,
    remembered,
    publish,
    key,
    sources,
    editing: editingThroughSources(editing, sources),
  }
}

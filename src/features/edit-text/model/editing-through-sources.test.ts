import { describe, expect, it } from 'vitest'
import type { ContentEditingPort } from '@/shared/api/content-editing'
import type { ContentSourcesPort } from '@/shared/api/content-sources'
import type { Catalogs } from '@/shared/lib/content-source'
import {
  editingThroughSources,
  SOURCE_UNPUBLISHED,
  SOURCE_UNWRITABLE,
} from './editing-through-sources'
import { compileText, contentSources } from './text-kinds'
import { editedLesson as edited, LESSON, LESSON_ROW } from '../testing/rows'

const ok = <T>(value: T) => ({ ok: true as const, value })
const missing = { ok: false as const, reason: 'refused' as const }

const ID = LESSON_ROW.id

function fakeServer() {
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
    drafts: async () => ok([]),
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
    editing: editingThroughSources(editing, sources),
  }
}

const compiledKept = (server: ReturnType<typeof fakeServer>, id = ID) => {
  const source = server.kept.get(server.key('lesson', id))
  return source ? compileText('lesson', source.source, source.catalogs) : undefined
}

describe('editingThroughSources', () => {
  it('writes a lesson draft as its source and catalog before publishing it', async () => {
    const server = fakeServer()
    server.publish('lesson', ID, LESSON)
    const body = edited('A new first sentence.')
    await server.editing.saveDraft('lesson', ID, { body, meta: {} })

    expect(await server.editing.publish('lesson', ID)).toMatchObject({ ok: true })
    expect(server.items.get(server.key('lesson', ID))).toStrictEqual(body)
    expect(server.kept.get(server.key('lesson', ID))?.rev).toBe(1)
    expect(compiledKept(server)).toStrictEqual({ ok: true, value: body })
    expect(server.remembered.length).toBeGreaterThan(0)
  })

  it('leaves a source alone that already compiles to the draft', async () => {
    const server = fakeServer()
    server.publish('lesson', ID, LESSON)
    const [written] = contentSources([LESSON_ROW]).sources
    if (!written) throw new Error('The fixture lesson is written')
    const handWritten = `${written.source}\n`
    server.kept.set(server.key('lesson', ID), {
      source: handWritten,
      rev: 4,
      catalogs: { ru: written.catalog },
    })
    await server.editing.saveDraft('lesson', ID, { body: LESSON, meta: {} })

    expect(await server.editing.publish('lesson', ID)).toMatchObject({ ok: true })
    expect(server.kept.get(server.key('lesson', ID))).toMatchObject({
      source: handWritten,
      rev: 4,
    })
  })

  it('refuses to publish over a source holding changes not yet published', async () => {
    const server = fakeServer()
    server.publish('lesson', ID, LESSON)
    const [written] = contentSources([
      { kind: 'lesson', id: ID, body: edited('Saved in the source, not published.') },
    ]).sources
    if (!written) throw new Error('The edited lesson is written')
    server.kept.set(server.key('lesson', ID), {
      source: written.source,
      rev: 2,
      catalogs: { ru: written.catalog },
    })
    await server.editing.saveDraft('lesson', ID, { body: edited('From the page.'), meta: {} })

    expect(await server.editing.publish('lesson', ID)).toStrictEqual({
      ok: false,
      reason: 'refused',
      code: SOURCE_UNPUBLISHED,
    })
    expect(server.items.get(server.key('lesson', ID))).toStrictEqual(LESSON)
    expect(server.kept.get(server.key('lesson', ID))?.rev).toBe(2)
  })

  it('refuses a draft whose source would not compile back to it', async () => {
    const server = fakeServer()
    server.publish('lesson', ID, LESSON)
    await server.editing.saveDraft('lesson', ID, { body: edited('Spaces after.  '), meta: {} })

    expect(await server.editing.publish('lesson', ID)).toStrictEqual({
      ok: false,
      reason: 'refused',
      code: SOURCE_UNWRITABLE,
    })
    expect(server.items.get(server.key('lesson', ID))).toStrictEqual(LESSON)
    expect(server.kept.size).toBe(0)
  })

  it('writes the source of a version brought back', async () => {
    const server = fakeServer()
    const first = server.publish('lesson', ID, LESSON)
    const body = edited('The second version.')
    await server.editing.saveDraft('lesson', ID, { body, meta: {} })
    await server.editing.publish('lesson', ID)

    expect(await server.editing.restore('lesson', ID, first)).toMatchObject({ ok: true })
    expect(server.items.get(server.key('lesson', ID))).toStrictEqual(LESSON)
    expect(server.kept.get(server.key('lesson', ID))?.rev).toBe(2)
    expect(compiledKept(server)).toStrictEqual({ ok: true, value: LESSON })
  })

  it('publishes other kinds as before, with no source', async () => {
    const server = fakeServer()
    await server.editing.saveDraft('piece', 'song', { body: { id: 'song' }, meta: {} })

    expect(await server.editing.publish('piece', 'song')).toMatchObject({ ok: true })
    expect(server.kept.size).toBe(0)
  })
})

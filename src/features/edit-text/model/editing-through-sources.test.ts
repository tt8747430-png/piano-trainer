import { describe, expect, it } from 'vitest'
import {
  DRAFT_CHANGED,
  LISTED_UNPUBLISHED,
  SOURCE_UNPUBLISHED,
  SOURCE_UNWRITABLE,
} from '@/shared/api/content-editing'
import { compileText, contentSources } from './text-kinds'
import { editedLesson as edited, LESSON, LESSON_ROW } from '../testing/rows'
import { fakeServer } from '../testing/server'

const ID = LESSON_ROW.id
const AS_OPENED = { after: ['page'] }

const compiledKept = (server: ReturnType<typeof fakeServer>, id = ID) => {
  const source = server.kept.get(server.key('lesson', id))
  return source ? compileText('lesson', source.source, source.catalogs) : undefined
}

describe('editingThroughSources', () => {
  it('writes a lesson draft as its source and catalog before publishing it', async () => {
    const server = fakeServer()
    server.publish('lesson', ID, LESSON)
    const body = edited('A new first sentence.')
    await server.editing.saveDraft('lesson', ID, { body, meta: {}, updatedAt: '' }, [])

    expect(await server.editing.publish('lesson', ID, AS_OPENED)).toMatchObject({ ok: true })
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
    await server.editing.saveDraft('lesson', ID, { body: LESSON, meta: {}, updatedAt: '' }, [])

    expect(await server.editing.publish('lesson', ID, AS_OPENED)).toMatchObject({ ok: true })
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
    await server.editing.saveDraft(
      'lesson',
      ID,
      { body: edited('From the page.'), meta: {}, updatedAt: '' },
      [],
    )

    expect(await server.editing.publish('lesson', ID, AS_OPENED)).toStrictEqual({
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
    await server.editing.saveDraft(
      'lesson',
      ID,
      { body: edited('Spaces after.  '), meta: {}, updatedAt: '' },
      [],
    )

    expect(await server.editing.publish('lesson', ID, AS_OPENED)).toStrictEqual({
      ok: false,
      reason: 'refused',
      code: SOURCE_UNWRITABLE,
    })
    expect(server.items.get(server.key('lesson', ID))).toStrictEqual(LESSON)
    expect(server.kept.size).toBe(0)
  })

  it('leaves the source alone when the publish breaks, so the next one goes through', async () => {
    const server = fakeServer()
    server.publish('lesson', ID, LESSON)
    const save = (text: string) =>
      server.editing.saveDraft('lesson', ID, { body: edited(text), meta: {}, updatedAt: '' }, [])
    await save('The first try.')
    server.failNextPublish()
    expect(await server.editing.publish('lesson', ID, AS_OPENED)).toMatchObject({ ok: false })
    expect(server.kept.size).toBe(0)
    await save('Edited a little more.')
    expect(await server.editing.publish('lesson', ID, AS_OPENED)).toMatchObject({ ok: true })
    expect(compiledKept(server)).toStrictEqual({
      ok: true,
      value: edited('Edited a little more.'),
    })
  })

  it('refuses a draft saved elsewhere since this one was opened', async () => {
    const server = fakeServer()
    server.publish('lesson', ID, LESSON)
    const body = edited('Theirs.')
    await server.editing.saveDraft('lesson', ID, { body, meta: {}, updatedAt: '' }, [])
    expect(await server.editing.publish('lesson', ID, { after: ['mine'] })).toMatchObject({
      code: DRAFT_CHANGED,
    })
  })

  it('writes the source of a version brought back', async () => {
    const server = fakeServer()
    const first = server.publish('lesson', ID, LESSON)
    const body = edited('The second version.')
    await server.editing.saveDraft('lesson', ID, { body, meta: {}, updatedAt: '' }, [])
    await server.editing.publish('lesson', ID, AS_OPENED)

    expect(await server.editing.restore('lesson', ID, first)).toMatchObject({ ok: true })
    expect(server.items.get(server.key('lesson', ID))).toStrictEqual(LESSON)
    expect(server.kept.get(server.key('lesson', ID))?.rev).toBe(2)
    expect(compiledKept(server)).toStrictEqual({ ok: true, value: LESSON })
  })

  it('refuses a level listing a lesson not published yet, and takes it once it is', async () => {
    const server = fakeServer()
    const body = {
      id: 'basics',
      stage: 'beginner',
      title: { en: 'Basics', ru: 'Основы' },
      goal: { en: 'Read and play.', ru: 'Читать и играть.' },
      chapters: [
        {
          id: 'keys',
          title: { en: 'Keys', ru: 'Клавиши' },
          steps: [{ kind: 'lesson', lessonId: ID }],
        },
      ],
    }
    await server.editing.saveDraft('journey', 'basics', { body, meta: {}, updatedAt: '' }, [])
    await server.editing.saveDraft('lesson', ID, { body: LESSON, meta: {}, updatedAt: '' }, [])

    expect(await server.editing.publish('journey', 'basics', AS_OPENED)).toStrictEqual({
      ok: false,
      reason: 'refused',
      code: LISTED_UNPUBLISHED,
    })
    server.publish('lesson', ID, LESSON)
    expect(await server.editing.publish('journey', 'basics', AS_OPENED)).toMatchObject({ ok: true })
  })

  it.each(['published', 'brought back'])(
    'refuses a level listing a deleted lesson to be %s',
    async (how) => {
      const server = fakeServer()
      const name = { en: 'Basics', ru: 'Основы' }
      const step = { kind: 'lesson', lessonId: 'deleted' }
      const body = {
        id: 'basics',
        stage: 'beginner',
        title: name,
        goal: name,
        chapters: [{ id: 'keys', title: name, steps: [step] }],
      }
      const version = server.publish('journey', 'basics', body)
      await server.editing.saveDraft('journey', 'basics', { body, meta: {}, updatedAt: '' }, [])
      expect(
        how === 'published'
          ? await server.editing.publish('journey', 'basics', AS_OPENED)
          : await server.editing.restore('journey', 'basics', version),
      ).toStrictEqual({ ok: false, reason: 'refused', code: LISTED_UNPUBLISHED })
    },
  )

  it('publishes other kinds as before, with no source', async () => {
    const server = fakeServer()
    await server.editing.saveDraft(
      'piece',
      'song',
      { body: { id: 'song' }, meta: {}, updatedAt: '' },
      [],
    )

    expect(await server.editing.publish('piece', 'song', AS_OPENED)).toMatchObject({ ok: true })
    expect(server.kept.size).toBe(0)
  })
})

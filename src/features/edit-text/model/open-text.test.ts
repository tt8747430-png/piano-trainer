import { expect, it } from 'vitest'
import { editedLesson, LESSON, LESSON_ROW } from '../testing/rows'
import { fakeServer } from '../testing/server'
import { openText } from './open-text'
import { compileText, contentSources } from './text-kinds'

const ID = LESSON_ROW.id

function storedAs(server: ReturnType<typeof fakeServer>, body: unknown) {
  const [written] = contentSources([{ kind: 'lesson', id: ID, body }]).sources
  if (!written) throw new Error('The lesson is written')
  server.kept.set(server.key('lesson', ID), {
    source: written.source,
    rev: 3,
    catalogs: { ru: written.catalog },
  })
}

async function opened(server: ReturnType<typeof fakeServer>) {
  const text = await openText(server.editing, server.sources, 'lesson', ID)
  if (!text.ok) throw new Error('The text opens')
  const { source, catalogs, ...rest } = text.value
  return { body: compileText('lesson', source, catalogs), ...rest }
}

const PAGE = editedLesson('Written on the page.')
const TEXT = editedLesson('Saved as text.')

it.each([
  [
    'the saved text',
    LESSON,
    undefined,
    { body: LESSON, rev: 3, stored: true, published: true, follows: [] },
  ],
  [
    'a newer draft from the page',
    LESSON,
    PAGE,
    { body: PAGE, rev: 3, stored: false, published: false, follows: ['page'] },
  ],
  [
    'saved text not yet published',
    TEXT,
    PAGE,
    { body: TEXT, rev: 3, stored: true, published: false, follows: [] },
  ],
  [
    'a draft with no text yet',
    undefined,
    PAGE,
    { body: PAGE, rev: null, stored: false, published: false, follows: ['page'] },
  ],
  [
    'the published lesson',
    undefined,
    undefined,
    { body: LESSON, rev: null, stored: false, published: true, follows: [] },
  ],
])('opens %s', async (_, text, draft, { body, ...rest }) => {
  const server = fakeServer()
  server.publish('lesson', ID, LESSON)
  if (text) storedAs(server, text)
  if (draft) server.drafts.set(server.key('lesson', ID), draft)
  expect(await opened(server)).toStrictEqual({ body: { ok: true, value: body }, ...rest })
})

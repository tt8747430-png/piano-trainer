import { createClient } from '@supabase/supabase-js'
import { expect, test } from 'vitest'
import type { Database } from '../supabase/database.types'
import { createSupabasePublicLibrary } from './supabase'

const AUTHOR = 'author-1'

const ITEM = {
  id: 'item-1',
  kind: 'song',
  title: 'Evening walk',
  author_id: AUTHOR,
  source_id: 'song-7',
  saves: 0,
  published_at: '2026-12-01T00:00:00Z',
  meta: {},
  opening: null,
  sectionOpening: null,
  flowOpening: 'C | G',
  opening_hand: null,
  body: {},
}

const signedIn = (id: string) =>
  JSON.stringify({
    access_token: 'token',
    refresh_token: 'token',
    token_type: 'bearer',
    expires_in: 3600,
    expires_at: Math.floor(Date.now() / 1000) + 3600,
    user: { id, app_metadata: {}, user_metadata: {}, aud: '', created_at: '' },
  })

function libraryOf(
  reader: string | null,
  asked: (address: URL, body: unknown) => void = () => undefined,
) {
  const client = createClient<Database>('http://library.test', 'key', {
    auth: {
      autoRefreshToken: false,
      storage: {
        getItem: (key) => (reader && key.endsWith('-auth-token') ? signedIn(reader) : null),
        setItem: () => undefined,
        removeItem: () => undefined,
      },
    },
    global: {
      fetch: (input, init) => {
        const address = new URL(input instanceof Request ? input.url : input)
        asked(address, init?.body)
        return Promise.resolve(
          Response.json(address.pathname.endsWith('/public_items') ? [ITEM] : []),
        )
      },
    },
  })
  return createSupabasePublicLibrary(() => Promise.resolve(client), { online: () => true })
}

test.each([
  ['its author', AUTHOR, 'song-7'],
  ['another learner', 'author-2', undefined],
  ['a visitor', null, undefined],
])('a public item names the song it came from only to %s', async (_, reader, source) => {
  const found = await libraryOf(reader).item(ITEM.id)
  expect(found).toMatchObject({ ok: true, value: { entry: { title: 'Evening walk' } } })
  expect(found.ok ? found.value?.ownSource : 'unread').toBe(source)
})

test('a public song saved in movements shows the chords of its first line', async () => {
  const found = await libraryOf(null).item(ITEM.id)
  expect(found.ok && found.value?.entry.opening).toBe('C | G')
})

const unquoted = (filter: string) =>
  [...filter.matchAll(/"((?:\\.|[^"\\])*)"/g)].map(([, text = '']) => text.replace(/\\(.)/g, '$1'))

test.each([
  ['100%', '%100\\%%'],
  ['a_b', '%a\\_b%'],
  ['c\\d', '%c\\\\d%'],
])('a search for %s looks for those very signs', async (query, pattern) => {
  const filters: string[] = []
  const library = libraryOf(null, (address) => filters.push(address.searchParams.get('or') ?? ''))
  await library.browse({ kind: 'song', sort: 'new', query })
  expect(unquoted(filters[0] ?? '')).toEqual([pattern, pattern])
})

test('publishes a title cut in the middle of an emoji without its half', async () => {
  const sent: unknown[] = []
  const library = libraryOf(AUTHOR, (_, body) => {
    if (typeof body === 'string') sent.push(JSON.parse(body))
  })
  await library.publish({
    kind: 'song',
    sourceId: 'song-7',
    title: `River ${'🌊'.slice(0, 1)}`,
    authorName: 'Clara',
    meta: {},
    body: {},
    version: '1',
  })
  expect(sent).toContainEqual(expect.objectContaining({ title: 'River ' }))
})

test('lists the songs of one author by their account, not their name', async () => {
  const asked: (string | null)[] = []
  const library = libraryOf(null, (address) => {
    if (address.pathname.endsWith('/public_items'))
      asked.push(address.searchParams.get('author_id'))
  })
  const found = await library.browse({ kind: 'song', sort: 'new', query: '', author: AUTHOR })
  expect(asked).toEqual([`eq.${AUTHOR}`])
  expect(found.ok && found.value.map((entry) => entry.authorId)).toEqual([AUTHOR])
})

import { expect, it } from 'vitest'
import type { PublicEntry, PublicLibrary } from '@/shared/api/public-library'
import { browseForgiving } from './browse-forgiving'

const song = (title: string, composer: string): PublicEntry => ({
  id: title,
  kind: 'song',
  title,
  authorId: 'author',
  authorName: 'A learner',
  authorAvatar: null,
  saves: 0,
  publishedAt: '2026-12-01T00:00:00Z',
  rating: null,
  meta: { composer },
})
const SONGS = [song('Nocturne in E♭', 'Chopin'), song('Clair de lune', 'Debussy')]

const libraryOf = (asked: string[]): Pick<PublicLibrary, 'browse'> => ({
  browse: ({ query }) => {
    asked.push(query)
    const held = SONGS.filter((each) =>
      `${each.title} ${each.meta.composer ?? ''}`.toLowerCase().includes(query.toLowerCase()),
    )
    return Promise.resolve({ ok: true, value: held })
  },
})
const titles = async (query: string, asked: string[] = []) => {
  const found = await browseForgiving(libraryOf(asked), { kind: 'song', sort: 'new', query })
  return found.ok ? found.value.map((each) => each.title) : null
}

it('finds a public song by a misspelt title or composer', async () => {
  expect(await titles('noctrne')).toEqual(['Nocturne in E♭'])
  expect(await titles('debusy')).toEqual(['Clair de lune'])
  expect(await titles('waltz')).toEqual([])
})

it('asks the server once when it finds something, or when nothing is typed', async () => {
  const asked: string[] = []
  expect(await titles('chopin', asked)).toEqual(['Nocturne in E♭'])
  expect(await titles('', asked)).toHaveLength(2)
  expect(asked).toEqual(['chopin', ''])
})

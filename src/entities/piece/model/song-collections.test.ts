import { describe, expect, it } from 'vitest'
import SNAPSHOT_FIXTURE from '@/shared/api/content/testing/snapshot'
import { parseSongCollections } from './song-collections'

const text = (en: string, ru = en) => ({ en, ru })

const listing = (fields: object = {}) => ({
  kind: 'listing',
  id: 'psalm',
  title: 'Псалом',
  key: 'Cm',
  meter: '3/4',
  ...fields,
})

const songs = (collection: object = {}, more: object[] = []) => ({
  id: 'songs',
  order: 2,
  kind: 'songs',
  collections: [
    { id: 'hymns', name: text('Hymns', 'Гимны'), entries: ['house', listing()], ...collection },
    ...more,
  ],
})

describe('parseSongCollections', () => {
  it('reads the songs row as it is written', () => {
    const row = SNAPSHOT_FIXTURE.find((each) => each.kind === 'collection' && each.id === 'songs')
    expect(parseSongCollections('songs', row?.body)).toStrictEqual({ ok: true, value: row?.body })
  })

  it.each([
    ['another row', 'id', { ...songs(), id: 'other' }],
    ['a collection with no name', 'collections.0.name.ru', songs({ name: text('Hymns', '') })],
    ['an entry with no id', 'collections.0.entries.0', songs({ entries: [' '] })],
    ['a listing in no key', 'collections.0.entries.0', songs({ entries: [listing({ key: 'H' })] })],
    [
      'a look in no known paint',
      'collections.0.look.paint',
      songs({ look: { picture: 'music', paint: 'red' } }),
    ],
    ['a studies mark that is false', 'collections.0.studies', songs({ studies: false })],
    [
      'a collection twice',
      'collections',
      songs({}, [{ id: 'hymns', name: text('Again'), entries: [] }]),
    ],
  ])('refuses %s, naming the field', (_, field, row) => {
    expect(parseSongCollections('songs', row)).toMatchObject({ ok: false, field })
  })
})

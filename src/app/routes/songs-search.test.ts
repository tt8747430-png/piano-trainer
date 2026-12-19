import { describe, expect, it } from 'vitest'
import { allSongsSearch, playlistSearch, readSongsSearch, songsHomeSearch } from './songs-search'

describe('readSongsSearch key', () => {
  it.each(['C', 'G', 'Am', 'Db', 'F#m', 'Bb'])('reads the key %s', (key) => {
    expect(readSongsSearch({ key }).key).toBe(key)
  })

  it.each([undefined, '', 'open', 'H', 'Cmaj', 'c', 'Fb', 7, null])(
    'reads %s as any key',
    (key) => {
      expect(readSongsSearch({ key }).key).toBe('any')
    },
  )

  it('keeps the key beside the search', () => {
    expect(readSongsSearch({ q: 'grace', key: 'G' })).toEqual({ q: 'grace', key: 'G' })
  })

  it('reads the key on All songs, a playlist and Songs', () => {
    const raw = { key: 'Am', __TSearchSchemaInput__: 'TSearchSchemaInput' } as const
    expect(allSongsSearch.validateSearch(raw).key).toBe('Am')
    expect(playlistSearch.validateSearch(raw).key).toBe('Am')
    expect(songsHomeSearch.validateSearch(raw).key).toBe('Am')
  })
})

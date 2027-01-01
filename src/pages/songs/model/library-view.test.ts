import { describe, expect, it } from 'vitest'
import type { LibraryLayout, ShelvedPlaylist } from '@/entities/library'
import type { Entry, KeyText } from '@/entities/piece'
import { libraryView, type ViewLookups } from './library-view'
import { NO_FILTER, type SongKey, type SongsFilter } from './songs-filter'

const listing = (id: string, key: KeyText): Entry => ({
  kind: 'listing',
  id,
  title: id,
  key,
  meter: '4/4',
})

const SONGS = [
  listing('let-it-be', 'C'),
  listing('twinkle', 'C'),
  listing('amazing-grace', 'G'),
  listing('fur-elise', 'Am'),
  listing('clair-de-lune', 'Db'),
  listing('jingle-bells', 'G'),
  listing('my-first-song', 'C'),
  listing('sketch', 'open'),
]
const byId = new Map(SONGS.map((entry) => [entry.id, entry]))

const hymns: ShelvedPlaylist = {
  id: 'hymns',
  name: 'Hymns',
  look: { picture: 'church', paint: 'sky' },
  parent: null,
  items: ['amazing-grace', 'jingle-bells', 'let-it-be', 'sketch'],
}
const LAYOUT: LibraryLayout = {
  playlists: [hymns],
  home: ['twinkle', 'fur-elise', 'clair-de-lune', 'my-first-song'],
  archive: [],
  trash: [],
}

const NAMES: Partial<Record<SongKey, string>> = {
  C: 'C major',
  G: 'G major',
  Am: 'A minor',
  Db: 'D♭ major',
}
const compare = (a: string, b: string) => a.localeCompare(b)
const LOOKUPS: ViewLookups = {
  entryOf: (id) => byId.get(id),
  titleOf: (entry) => entry.title,
  playlistName: (playlist) => playlist.name,
  favourites: new Set(['let-it-be', 'amazing-grace']),
  learned: new Set(),
  playedOf: () => null,
  compare,
  addedOf: () => null,
  detailWords: () => [],
  keyName: (key) => NAMES[key] ?? key,
}

const view = (
  filter: SongsFilter,
  place: string | null = null,
  options: { favouritesOnly?: boolean } = {},
) =>
  libraryView(LAYOUT, place, filter, 'title', 'ascending', LOOKUPS, { lists: 'songs', ...options })
const ids = (shown: ReturnType<typeof view>) => shown.songs.map((entry) => entry.id)

it('lists a playlist’s songs in the order they stand in it', () => {
  const inOrder: LibraryLayout = {
    ...LAYOUT,
    playlists: [{ ...hymns, items: ['sketch', 'amazing-grace', 'let-it-be'] }],
  }
  const shown = libraryView(inOrder, 'hymns', NO_FILTER, 'playlist', 'descending', LOOKUPS)
  expect(shown.songs.map((entry) => entry.id)).toEqual(['sketch', 'amazing-grace', 'let-it-be'])
})

describe('libraryView by key', () => {
  it('keeps only the songs in the chosen key', () => {
    const shown = view({ ...NO_FILTER, key: 'C' })
    expect(ids(shown)).toEqual(['let-it-be', 'my-first-song', 'twinkle'])
    expect(shown.filtering).toBe(true)
  })

  it('keeps songs without a key only when no key is chosen', () => {
    expect(ids(view(NO_FILTER))).toContain('sketch')
    expect(ids(view({ ...NO_FILTER, key: 'G' }))).not.toContain('sketch')
  })

  it('counts each key in scope, most first, then by name, leaving out songs without a key', () => {
    expect(view(NO_FILTER).keys).toEqual([
      { key: 'C', count: 3 },
      { key: 'G', count: 2 },
      { key: 'Am', count: 1 },
      { key: 'Db', count: 1 },
    ])
  })

  it('counts the whole scope whatever key is chosen', () => {
    expect(view({ ...NO_FILTER, key: 'Am' }).keys).toEqual(view(NO_FILTER).keys)
  })

  it('filters and counts within a playlist', () => {
    const shown = view({ ...NO_FILTER, key: 'G' }, 'hymns')
    expect(ids(shown)).toEqual(['amazing-grace', 'jingle-bells'])
    expect(shown.keys).toEqual([
      { key: 'G', count: 2 },
      { key: 'C', count: 1 },
    ])
  })

  it('counts only the favourites in Favourites', () => {
    expect(view(NO_FILTER, null, { favouritesOnly: true }).keys).toEqual([
      { key: 'C', count: 1 },
      { key: 'G', count: 1 },
    ])
  })

  it('combines the key with the search', () => {
    expect(ids(view({ q: 'twin', key: 'C' }))).toEqual(['twinkle'])
    expect(ids(view({ q: 'twin', key: 'G' }))).toEqual([])
  })
})

describe('libraryView by search', () => {
  it('lists what it finds in one order, whichever playlist holds it', () => {
    const shown = libraryView(
      LAYOUT,
      null,
      { ...NO_FILTER, q: 'le' },
      'title',
      'ascending',
      LOOKUPS,
      { lists: 'everything' },
    )
    expect(ids(shown)).toEqual(['jingle-bells', 'let-it-be', 'twinkle'])
    expect(shown.whole).toBe(false)
  })
})

describe('libraryView by last played', () => {
  it('places a song not played yet by the day it was added, in a playlist or not', () => {
    const played = new Map([
      ['twinkle', '2026-12-20T10:00:00.000Z'],
      ['fur-elise', '2026-12-25T10:00:00.000Z'],
    ])
    const added = new Map([['jingle-bells', '2026-12-24T10:00:00.000Z']])
    const shown = libraryView(
      LAYOUT,
      null,
      NO_FILTER,
      'played',
      'descending',
      {
        ...LOOKUPS,
        playedOf: (id) => played.get(id) ?? null,
        addedOf: (id) => added.get(id) ?? null,
      },
      { lists: 'everything' },
    )
    expect(ids(shown).slice(0, 3)).toEqual(['fur-elise', 'jingle-bells', 'twinkle'])
  })
})

describe('libraryView’s playlists', () => {
  const playlist = (name: string): ShelvedPlaylist => ({ ...hymns, id: name, name, items: [] })
  const layout: LibraryLayout = {
    ...LAYOUT,
    playlists: [playlist('Slow'), playlist('Fast'), playlist('Mixed')],
  }
  const shelf = (sort: 'title' | 'played', direction: 'ascending' | 'descending') =>
    libraryView(layout, null, NO_FILTER, sort, direction, LOOKUPS)
  const names = (shown: ReturnType<typeof shelf>) =>
    shown.playlists.map((each) => each.playlist.name)

  it('stand in the learner’s own order, which can be changed, when the songs are sorted by date', () => {
    const shown = shelf('played', 'descending')
    expect(names(shown)).toEqual(['Slow', 'Fast', 'Mixed'])
    expect(shown.playlistsMove).toBe(true)
  })

  it('go by name both ways when sorted by title, and then cannot be moved', () => {
    expect(names(shelf('title', 'ascending'))).toEqual(['Fast', 'Mixed', 'Slow'])
    expect(names(shelf('title', 'descending'))).toEqual(['Slow', 'Mixed', 'Fast'])
    expect(shelf('title', 'ascending').playlistsMove).toBe(false)
  })
})

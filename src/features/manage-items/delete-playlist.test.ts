import { describe, expect, it, vi } from 'vitest'
import { createLibraryStore, DEFAULT_PLAYLIST_LOOK, type LibraryCatalog } from '@/entities/library'
import { createMemoryStorage } from '@/shared/lib'
import { archivePlaylist } from './archive-playlist'
import { deletePlaylists } from './delete-playlist'
import { makePlaylist } from './make-playlist'
import { moveTo } from './move-to'

const CATALOG = { collections: [], keptSongs: ['waltz', 'march', 'air'] }

const BACH: LibraryCatalog['collections'][number] = {
  id: 'bach',
  kind: 'songs',
  name: { en: 'Bach', ru: 'Бах' },
  look: DEFAULT_PLAYLIST_LOOK,
  parent: null,
  items: ['minuet'],
}

const libraryOf = () => {
  const store = createLibraryStore({
    storage: createMemoryStorage(),
    otherTabs: new EventTarget(),
  })
  const ballads = makePlaylist(store, CATALOG, { name: 'Ballads' }, { songs: ['waltz', 'march'] })
  const slow = makePlaylist(store, CATALOG, { name: 'Slow' }, { songs: ['air'], parent: ballads })
  if (!ballads || !slow) throw new Error('The playlists were not made')
  return { store, ballads, slow }
}

describe('deleting a playlist', () => {
  it('puts its songs in the Trash, and Undo brings all of it back', () => {
    const { store, ballads, slow } = libraryOf()
    const { collections, home } = store.getState()
    const { songsIn, undo } = deletePlaylists(store, CATALOG, [ballads], [])
    expect(songsIn).toBe('trash')
    expect(store.getState().collections).toEqual([])
    undo()
    expect(store.getState()).toMatchObject({ collections, home, trash: [] })
    expect(store.getState().collections.map((each) => each.id)).toEqual([ballads, slow])
  })

  it('puts a built-in song in the archive, so it is said to be there', () => {
    const { store, slow } = libraryOf()
    const catalog = { ...CATALOG, collections: [BACH] }
    moveTo(store, catalog, { songs: ['minuet'], playlists: [] }, slow)
    expect(deletePlaylists(store, catalog, [slow], []).songsIn).toBe('both')
    expect(store.getState().archive).toMatchObject([{ kind: 'song', id: 'minuet' }])
  })

  it('takes one inside an archived playlist out of it, and its songs go to the Trash', () => {
    const { store, ballads, slow } = libraryOf()
    archivePlaylist(store, CATALOG, ballads)
    expect(deletePlaylists(store, CATALOG, [slow], []).songsIn).toBe('trash')
    expect(store.getState()).toMatchObject({
      archive: [{ playlist: { id: ballads, items: ['waltz', 'march'] }, subplaylists: [] }],
      trash: [{ id: 'air' }],
    })
  })

  it('withdraws Undo when the library is arranged anew, not when a song is marked', () => {
    const { store, slow } = libraryOf()
    const { changes } = deletePlaylists(store, CATALOG, [slow], [])
    const changed = vi.fn()
    changes(changed)
    store.setState({ favourites: ['waltz'] })
    expect(changed).not.toHaveBeenCalled()
    moveTo(store, CATALOG, { songs: ['waltz'], playlists: [] }, null)
    expect(changed).toHaveBeenCalled()
  })
})

it('leaves a song where it is when the playlist it should go to is gone', () => {
  const { store, ballads, slow } = libraryOf()
  deletePlaylists(store, CATALOG, [slow], [])
  const { collections, home } = store.getState()
  expect(moveTo(store, CATALOG, { songs: ['waltz'], playlists: [] }, slow).songs).toEqual([])
  expect(store.getState()).toMatchObject({ collections, home })
  expect(collections.find((each) => each.id === ballads)?.items).toContain('waltz')
})

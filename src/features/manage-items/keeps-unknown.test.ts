import { describe, expect, it } from 'vitest'
import {
  arrangeLibrary,
  createLibraryStore,
  DEFAULT_PLAYLIST_LOOK,
  type LibraryCatalog,
  type LibraryState,
  type SongCollection,
} from '@/entities/library'
import { createMemoryStorage } from '@/shared/lib'
import { archiveSongs, restoreSongs } from './archive-songs'
import { deletePlaylists } from './delete-playlist'
import { orderPlaylists, orderSongs } from './order'

const CATALOG: LibraryCatalog = { collections: [], keptSongs: ['song-1', 'song-2', 'song-3'] }
const BACH: LibraryCatalog['collections'][number] = {
  id: 'bach',
  kind: 'songs',
  name: { en: 'Bach', ru: 'Бах' },
  look: DEFAULT_PLAYLIST_LOOK,
  parent: null,
  items: ['minuet'],
}
const HOME = { playlist: null, index: 0 }

const playlist = (id: string, items: readonly string[], parent: string | null = null) =>
  ({
    id,
    kind: 'songs',
    name: id,
    look: DEFAULT_PLAYLIST_LOOK,
    parent,
    items,
  }) satisfies SongCollection

function libraryWith(state: Partial<LibraryState>) {
  const saving = { storage: createMemoryStorage(), otherTabs: new EventTarget() }
  createLibraryStore(saving).setState(state)
  return createLibraryStore(saving)
}

describe('what this device does not have yet', () => {
  it('stays in its playlist, the Archive and the Trash when another song is archived', () => {
    const store = libraryWith({
      collections: [playlist('folder-1', ['song-1', 'song-70', 'song-2'])],
      home: ['song-71', 'song-3'],
      archive: [{ kind: 'song', id: 'song-72', from: HOME, at: 1 }],
      trash: [{ id: 'song-73', from: HOME, at: 1 }],
    })
    archiveSongs(store, CATALOG, ['song-3'])
    expect(store.getState()).toMatchObject({
      collections: [{ items: ['song-1', 'song-70', 'song-2'] }],
      home: ['song-71'],
      archive: [{ id: 'song-3' }, { id: 'song-72' }],
      trash: [{ id: 'song-73' }],
    })
  })

  it('keeps its place when the songs and playlists beside it are ordered', () => {
    const store = libraryWith({
      collections: [
        playlist('folder-1', ['song-1', 'song-70', 'song-2']),
        playlist('folder-2', [], 'new-built-in'),
      ],
      placements: [{ id: 'new-built-in', parent: null, items: ['song-71'] }],
      playlistOrder: ['folder-1', 'new-built-in', 'folder-2'],
    })
    orderSongs(store, CATALOG, 'folder-1', ['song-2', 'song-1'])
    orderPlaylists(store, CATALOG, ['folder-2', 'folder-1'])
    expect(store.getState()).toMatchObject({
      collections: [
        { id: 'folder-2', parent: 'new-built-in' },
        { id: 'folder-1', items: ['song-2', 'song-70', 'song-1'] },
      ],
      placements: [{ id: 'new-built-in', parent: null, items: ['song-71'] }],
      playlistOrder: ['folder-2', 'new-built-in', 'folder-1'],
    })
  })

  it('goes where a deleted playlist’s own songs go, and a built-in playlist to the Archive', () => {
    const store = libraryWith({
      collections: [playlist('folder-1', ['song-70', 'new-minuet'])],
      placements: [{ id: 'new-built-in', parent: 'folder-1', items: ['new-waltz'] }],
    })
    deletePlaylists(store, CATALOG, ['folder-1'], [])
    const { collections, archive, trash } = store.getState()
    expect(collections).toEqual([])
    expect(trash).toMatchObject([{ id: 'song-70' }])
    expect(archive).toMatchObject([
      { kind: 'song', id: 'new-minuet' },
      { kind: 'playlist', playlist: { id: 'new-built-in', items: ['new-waltz'] } },
    ])
  })

  it('is not shown, and a song archived with a playlist that is missing can be restored', () => {
    const store = libraryWith({
      collections: [playlist('folder-1', ['song-70', 'song-2'])],
      archive: [
        {
          kind: 'playlist',
          playlist: { id: 'new-built-in', parent: null, items: ['song-1', 'song-71'] },
          subplaylists: [],
          index: 0,
          at: 1,
        },
      ],
    })
    const shown = arrangeLibrary(store.getState(), CATALOG)
    expect(shown.playlists).toMatchObject([{ id: 'folder-1', items: ['song-2'] }])
    expect(shown.home).toEqual(['song-3'])
    expect(shown.archive).toMatchObject([{ kind: 'song', id: 'song-1' }])
    restoreSongs(store, CATALOG, ['song-1'])
    expect(store.getState().home).toContain('song-1')
    expect(store.getState().archive).toMatchObject([{ playlist: { items: ['song-71'] } }])
  })
  it('keeps a known playlist archived under one that is missing out of the live ones', () => {
    const store = libraryWith({
      archive: [
        {
          kind: 'playlist',
          playlist: { id: 'new-built-in', parent: null, items: [] },
          subplaylists: [{ id: 'bach', parent: 'new-built-in', items: ['minuet'] }],
          index: 0,
          at: 1,
        },
      ],
    })
    const shown = arrangeLibrary(store.getState(), { collections: [BACH], keptSongs: [] })
    expect(shown.playlists).toEqual([])
    expect(shown.archive).toMatchObject([{ kind: 'song', id: 'minuet' }])
  })
})

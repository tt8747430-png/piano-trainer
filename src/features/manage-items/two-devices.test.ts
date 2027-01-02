import { describe, expect, it } from 'vitest'
import {
  arrangeLibrary,
  createLibraryStore,
  DEFAULT_PLAYLIST_LOOK,
  LIBRARY_STORAGE_KEY,
  LIBRARY_VERSION,
  putAwayKept,
  type LibraryCatalog,
  type LibraryState,
  type LibraryStore,
  type SongCollection,
} from '@/entities/library'
import { createMemoryStorage } from '@/shared/lib'
import { mergeDocuments } from '@/shared/lib/sync/merge'
import { archivePlaylist } from './archive-playlist'
import { archiveSongs } from './archive-songs'
import { makePlaylist } from './make-playlist'
import { moveTo } from './move-to'
import { orderSongs } from './order'
import { trashSongs } from './trash-song'

const BACH: LibraryCatalog['collections'][number] = {
  id: 'bach',
  kind: 'songs',
  name: { en: 'Bach', ru: 'Бах' },
  look: DEFAULT_PLAYLIST_LOOK,
  parent: null,
  items: ['minuet', 'musette'],
}
const CATALOG: LibraryCatalog = {
  collections: [BACH],
  keptSongs: ['song-1', 'song-2', 'song-3', 'song-4'],
}
const JOINED = ['collections', 'placements', 'playlistOrder', 'home', 'archive', 'favourites']

const playlist = (number: number, items: readonly string[], parent: string | null = null) =>
  ({
    id: `folder-${number}`,
    kind: 'songs',
    name: `Playlist ${number}`,
    look: DEFAULT_PLAYLIST_LOOK,
    parent,
    items,
  }) satisfies SongCollection

function opened(state: unknown): LibraryStore {
  const storage = createMemoryStorage()
  storage.setItem(LIBRARY_STORAGE_KEY, JSON.stringify({ state, version: LIBRARY_VERSION }))
  return createLibraryStore({ storage, otherTabs: new EventTarget() })
}

type Edit = (store: LibraryStore) => void

function afterSync(
  before: Partial<LibraryState>,
  here: Edit,
  there: Edit,
  newer: 'here' | 'there',
) {
  const base = { ...opened({}).getState(), ...before }
  const edited = (edit: Edit, updatedAt: string) => {
    const store = opened(base)
    edit(store)
    return { id: 'state', data: { ...store.getState() }, updatedAt, deleted: false }
  }
  const mine = edited(here, newer === 'here' ? '2' : '1')
  const theirs = edited(there, newer === 'there' ? '2' : '1')
  const merged = mergeDocuments(
    mine,
    theirs,
    { id: 'state', data: base, updatedAt: '', deleted: false },
    { joinedFields: JOINED },
  ).data
  return arrangeLibrary(
    opened(putAwayKept({ merged, mine: mine.data, theirs: theirs.data, base })).getState(),
    CATALOG,
  )
}

const makeOne: Edit = (store) => void makePlaylist(store, CATALOG, { name: 'New' })
const into =
  (songs: readonly string[], to: string): Edit =>
  (store) =>
    void moveTo(store, CATALOG, { songs, playlists: [] }, to)
const putAway = ({ archive, trash }: ReturnType<typeof afterSync>) => ({
  archive: archive.map((entry) => (entry.kind === 'song' ? entry.id : entry.playlist.id)),
  trash: trash.map(({ id }) => id),
})

describe.each(['here', 'there'] as const)('two devices, the newer one %s', (newer) => {
  it('keeps a playlist inside one archived here and added to there', () => {
    const { playlists, archive } = afterSync(
      {
        collections: [playlist(1, ['song-1']), playlist(2, ['song-2'], 'folder-1')],
        home: ['song-3', 'song-4'],
      },
      (store) => archivePlaylist(store, CATALOG, 'folder-1'),
      into(['song-3'], 'folder-1'),
      newer,
    )
    expect(playlists.filter(({ id }) => id !== 'bach')).toMatchObject([
      { id: 'folder-1', parent: null, items: ['song-1', 'song-3'] },
      { id: 'folder-2', parent: 'folder-1', items: ['song-2'] },
    ])
    expect(archive).toEqual([])
  })

  it.each([
    ['archived', archiveSongs, { archive: ['minuet', 'song-1'], trash: [] }],
    ['put in the Trash', trashSongs, { archive: ['minuet'], trash: ['song-1'] }],
  ])(
    'leaves a song %s here where it is when the other device did not move it',
    (_what, away, expected) => {
      const after = afterSync(
        {},
        (store) => {
          away(store, CATALOG, ['song-1'])
          archiveSongs(store, CATALOG, ['minuet'])
        },
        makeOne,
        newer,
      )
      expect(putAway(after)).toEqual(expected)
      expect(after.home).toEqual(['song-2', 'song-3', 'song-4'])
    },
  )

  it('keeps a song the other device moved into a playlist of its own out of the Trash', () => {
    const after = afterSync(
      { collections: [playlist(1, [])] },
      (store) => trashSongs(store, CATALOG, ['song-1']),
      into(['song-1'], 'folder-1'),
      newer,
    )
    expect(putAway(after)).toEqual({ archive: [], trash: [] })
    expect(after.playlists.find(({ id }) => id === 'folder-1')?.items).toEqual(['song-1'])
  })

  it('leaves an app playlist archived here in the Archive when the other device did not touch it', () => {
    const after = afterSync({}, (store) => archivePlaylist(store, CATALOG, 'bach'), makeOne, newer)
    expect(putAway(after)).toEqual({ archive: ['bach'], trash: [] })
    expect(after.playlists.map(({ name }) => name)).toEqual(['New'])
  })

  it('keeps an app playlist archived here when the other device put a song in it', () => {
    const after = afterSync(
      {},
      (store) => archivePlaylist(store, CATALOG, 'bach'),
      (store) => {
        makeOne(store)
        into(['song-1'], 'bach')(store)
      },
      newer,
    )
    expect(after.playlists.find(({ id }) => id === 'bach')?.items).toEqual([
      'minuet',
      'musette',
      'song-1',
    ])
    expect(after.home).not.toContain('song-1')
  })

  it('keeps the order made here when the other device only added a song', () => {
    const after = afterSync(
      { collections: [playlist(1, ['song-1', 'song-2', 'song-3'])], home: ['song-4'] },
      (store) => orderSongs(store, CATALOG, 'folder-1', ['song-3', 'song-2', 'song-1']),
      into(['song-4'], 'folder-1'),
      newer,
    )
    expect(after.playlists[0]?.items).toEqual(['song-3', 'song-2', 'song-1', 'song-4'])
  })
})

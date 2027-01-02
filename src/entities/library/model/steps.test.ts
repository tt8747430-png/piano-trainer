import { describe, expect, it } from 'vitest'
import { createMemoryStorage, saveNow } from '@/shared/lib'
import { createLibraryStore, LIBRARY_STORAGE_KEY, LIBRARY_VERSION } from './store'
import {
  cardLooksGone,
  foldersBecomeCollections,
  personalSongIds,
  playlistsRenamed,
  setlistsBecomeFolders,
  sortsRenamed,
} from './steps'

const opened = (storage: Storage) => createLibraryStore({ storage, otherTabs: new EventTarget() })

const savedAt = (version: number, state: unknown) => {
  const storage = createMemoryStorage()
  storage.setItem(LIBRARY_STORAGE_KEY, JSON.stringify({ state, version }))
  return storage
}

const VERSION_1 = {
  favourites: ['bz3', 'my-2'],
  setlists: [
    { id: 'set-1', name: 'Sunday', pieces: ['bz1', 'my-2'] },
    { id: 'set-4', name: 'Warm-ups', pieces: ['hanon-1'] },
  ],
  nextSetlist: 5,
}

const FOLDER = { id: 'folder-2', name: 'Hymns I play', picture: 'church', paint: 'grass' }

const VERSION_2 = {
  folders: [{ ...FOLDER, songs: ['bz1', 'bz2'] }],
  home: ['my-1'],
  favourites: ['bz1'],
  archive: [{ kind: 'song', id: 'my-3', from: { folder: null, index: 1 } }],
  sort: 'name',
  nextFolder: 3,
}

const VERSION_3 = {
  ...VERSION_2,
  folders: [{ ...FOLDER, parent: null, songs: ['bz1', 'bz2'] }],
  sort: 'recent',
}

const VERSION_4 = { ...VERSION_3, cardLooks: { home: { style: 'compact' } } }
const VERSION_5 = { ...VERSION_4, songDetails: { 'my-1': { level: 2, tags: ['slow'] } } }
const VERSION_6 = { ...VERSION_5, trash: [{ id: 'my-4', from: { folder: null, index: 0 } }] }
const VERSION_7 = { ...VERSION_6, sort: 'title', direction: 'ascending' }
const VERSION_8 = {
  ...VERSION_7,
  archive: [{ kind: 'song', id: 'my-3', from: { folder: null, index: 1 }, at: 1_763_000_000_000 }],
}

describe('the library store’s steps', () => {
  it('makes each setlist a personal folder of its songs', () => {
    expect(setlistsBecomeFolders(VERSION_1)).toEqual({
      favourites: ['bz3', 'my-2'],
      folders: [
        { id: 'folder-1', name: 'Sunday', picture: 'music', paint: 'sand', songs: ['bz1', 'my-2'] },
        { id: 'folder-4', name: 'Warm-ups', picture: 'music', paint: 'sand', songs: ['hanon-1'] },
      ],
      home: [],
      archive: [],
      nextFolder: 5,
    })
    expect(setlistsBecomeFolders(7)).toBe(7)
  })

  it('names the sorts as they were renamed, dropping those that went', () => {
    expect(sortsRenamed({ sort: 'name' })).toEqual({ sort: 'title', direction: 'ascending' })
    expect(sortsRenamed({ sort: 'recent' })).toEqual({ sort: 'played', direction: 'descending' })
    expect(sortsRenamed({ sort: 'key', home: [] })).toEqual({ home: [] })
  })

  it('leaves the card looks behind', () => {
    expect(cardLooksGone({ cardLooks: {}, home: ['bz1'] })).toEqual({ home: ['bz1'] })
  })

  it('gives the learner’s songs their song ids wherever the library holds them', () => {
    const folder = (songs: readonly string[]) => ({ ...FOLDER, parent: null, songs })
    const from = { folder: null, index: 0 }
    expect(
      personalSongIds({
        folders: [folder(['bz1', 'my-2'])],
        home: ['my-1', 'bz3'],
        favourites: ['my-1'],
        archive: [
          { kind: 'song', id: 'my-3', from, at: 1 },
          {
            kind: 'folder',
            folder: folder(['my-4']),
            subfolders: [folder(['my-5', 'bz2'])],
            index: 0,
            at: 2,
          },
        ],
        trash: [{ id: 'my-6', from, at: 3 }],
        sort: 'played',
        songLooks: { 'my-1': { picture: 'music', paint: 'sand' }, bz1: { picture: 'church' } },
        songDetails: { 'my-2': { level: 2 } },
        nextFolder: 3,
      }),
    ).toEqual({
      folders: [folder(['bz1', 'song-2'])],
      home: ['song-1', 'bz3'],
      favourites: ['song-1'],
      archive: [
        { kind: 'song', id: 'song-3', from, at: 1 },
        {
          kind: 'folder',
          folder: folder(['song-4']),
          subfolders: [folder(['song-5', 'bz2'])],
          index: 0,
          at: 2,
        },
      ],
      trash: [{ id: 'song-6', from, at: 3 }],
      sort: 'played',
      songLooks: { 'song-1': { picture: 'music', paint: 'sand' }, bz1: { picture: 'church' } },
      songDetails: { 'song-2': { level: 2 } },
      nextFolder: 3,
    })
  })

  it('leaves a library save it cannot read as it is', () => {
    expect(personalSongIds('broken')).toBe('broken')
    expect(foldersBecomeCollections('broken')).toBe('broken')
  })

  it('makes the learner’s folders song collections, and a catalog one’s place view state', () => {
    const catalog = {
      id: 'hymns',
      parent: 'folder-2',
      picture: 'book',
      paint: 'sky',
      songs: ['h1'],
    }
    expect(
      foldersBecomeCollections({
        folders: [{ ...FOLDER, parent: null, songs: ['bz1'] }, catalog],
        archive: [
          { kind: 'song', id: 'bz3' },
          {
            kind: 'folder',
            folder: { ...FOLDER, id: 'folder-5', parent: null, songs: [] },
            subfolders: [],
          },
        ],
        nextFolder: 6,
      }),
    ).toEqual({
      collections: [
        {
          id: 'folder-2',
          kind: 'songs',
          name: 'Hymns I play',
          look: { picture: 'church', paint: 'grass' },
          parent: null,
          items: ['bz1'],
        },
      ],
      placements: [{ id: 'hymns', parent: 'folder-2', items: ['h1'] }],
      folderOrder: ['folder-2', 'hymns'],
      archive: [
        { kind: 'song', id: 'bz3' },
        {
          kind: 'folder',
          folder: {
            id: 'folder-5',
            kind: 'songs',
            name: 'Hymns I play',
            look: { picture: 'church', paint: 'grass' },
            parent: null,
            items: [],
          },
          subfolders: [],
        },
      ],
      nextFolder: 6,
    })
  })

  it('reads a version-10 save forward, keeping the old save', () => {
    const saved = { ...VERSION_8, folders: [{ ...FOLDER, parent: null, songs: ['bz1'] }] }
    const storage = savedAt(10, saved)
    const state = opened(storage).getState()
    expect(state.collections).toEqual([
      {
        id: 'folder-2',
        kind: 'songs',
        name: 'Hymns I play',
        look: { picture: 'church', paint: 'grass' },
        parent: null,
        items: ['bz1'],
      },
    ])
    expect(storage.getItem(`${LIBRARY_STORAGE_KEY}.v10`)).toBe(
      JSON.stringify({ state: saved, version: 10 }),
    )
  })

  it('names the library’s playlists as playlists wherever the save holds them', () => {
    const playlist = {
      id: 'folder-5',
      kind: 'songs',
      name: 'Hymns I play',
      parent: null,
      items: [],
    }
    expect(
      playlistsRenamed({
        collections: [playlist],
        folderOrder: ['folder-5'],
        archive: [
          { kind: 'song', id: 'bz3', from: { folder: 'folder-5', index: 1 }, at: 1 },
          { kind: 'folder', folder: playlist, subfolders: [playlist], index: 0, at: 2 },
        ],
        trash: [{ id: 'song-4', from: { folder: null, index: 0 }, at: 3 }],
        nextFolder: 6,
      }),
    ).toEqual({
      collections: [playlist],
      playlistOrder: ['folder-5'],
      archive: [
        { kind: 'song', id: 'bz3', from: { playlist: 'folder-5', index: 1 }, at: 1 },
        { kind: 'playlist', playlist, subplaylists: [playlist], index: 0, at: 2 },
      ],
      trash: [{ id: 'song-4', from: { playlist: null, index: 0 }, at: 3 }],
      nextPlaylist: 6,
    })
    expect(playlistsRenamed('broken')).toBe('broken')
  })

  it('reads a version-11 save forward, keeping the old save', () => {
    const playlist = {
      id: 'folder-2',
      kind: 'songs',
      name: 'Hymns I play',
      look: { picture: 'church', paint: 'grass' },
      parent: null,
      items: ['bz1'],
    }
    const archived = { ...playlist, id: 'folder-3', items: ['bz2'] }
    const saved = {
      collections: [playlist],
      placements: [],
      folderOrder: ['folder-2'],
      home: [],
      favourites: [],
      archive: [
        { kind: 'folder', folder: archived, subfolders: [], index: 1, at: 5 },
        { kind: 'song', id: 'bz3', from: { folder: 'folder-2', index: 0 }, at: 6 },
      ],
      trash: [{ id: 'song-4', from: { folder: 'folder-2', index: 1 }, at: 7 }],
      sort: 'played',
      direction: 'descending',
      nextFolder: 4,
      songLooks: {},
      songDetails: {},
    }
    const storage = savedAt(11, saved)
    const state = opened(storage).getState()
    expect(state.playlistOrder).toEqual(['folder-2'])
    expect(state.archive).toEqual([
      { kind: 'playlist', playlist: archived, subplaylists: [], index: 1, at: 5 },
      { kind: 'song', id: 'bz3', from: { playlist: 'folder-2', index: 0 }, at: 6 },
    ])
    expect(state.trash).toEqual([{ id: 'song-4', from: { playlist: 'folder-2', index: 1 }, at: 7 }])
    expect(storage.getItem(`${LIBRARY_STORAGE_KEY}.v11`)).toBe(
      JSON.stringify({ state: saved, version: 11 }),
    )
  })

  it('reads a version-1 save forward, its setlists as folders', () => {
    const state = opened(savedAt(1, VERSION_1)).getState()
    expect(state.collections.map((each) => [each.id, each.name, each.items])).toEqual([
      ['folder-1', 'Sunday', ['bz1', 'song-2']],
      ['folder-4', 'Warm-ups', ['hanon-1']],
    ])
    expect(state.favourites).toEqual(['bz3', 'song-2'])
  })

  it.each([
    [2, VERSION_2, 'title'],
    [3, VERSION_3, 'played'],
    [4, VERSION_4, 'played'],
    [5, VERSION_5, 'played'],
    [6, VERSION_6, 'played'],
    [7, VERSION_7, 'title'],
    [8, VERSION_8, 'title'],
    [9, VERSION_8, 'title'],
  ])('reads a version-%i save forward', (version, saved, sort) => {
    const state = opened(savedAt(version, saved)).getState()
    expect(state.collections.map((each) => [each.id, each.items])).toEqual([
      ['folder-2', ['bz1', 'bz2']],
    ])
    expect(state.home).toEqual(['song-1'])
    expect(state.archive.map((entry) => (entry.kind === 'song' ? entry.id : null))).toEqual([
      'song-3',
    ])
    expect(state.sort).toBe(sort)
  })

  it('merges a discarded save into the library kept since, and renames it', () => {
    const discarded = JSON.stringify({ state: VERSION_8, version: 8 })
    const storage = savedAt(LIBRARY_VERSION, {
      collections: [
        {
          id: 'folder-1',
          kind: 'songs',
          name: 'New',
          look: { picture: 'music', paint: 'sand' },
          parent: null,
          items: ['bz2'],
        },
      ],
      home: ['song-5'],
      favourites: ['bz9'],
      archive: [],
      trash: [],
      sort: 'played',
      direction: 'descending',
      nextPlaylist: 2,
    })
    storage.setItem(`${LIBRARY_STORAGE_KEY}.v8`, discarded)

    const store = opened(storage)
    const state = store.getState()

    expect(state.collections.map((each) => [each.id, each.items])).toEqual([
      ['folder-1', ['bz2']],
      ['folder-2', ['bz1']],
    ])
    expect(state.home).toEqual(['song-5', 'song-1'])
    expect(state.favourites).toEqual(['bz9', 'bz1'])
    expect(state.trash.map((song) => song.id)).toEqual(['song-4'])
    expect(state.sort).toBe('played')
    expect(storage.getItem(`${LIBRARY_STORAGE_KEY}.v8`)).toBeNull()
    expect(storage.getItem(`${LIBRARY_STORAGE_KEY}.v8.recovered`)).toBe(discarded)

    store.setState({ favourites: [] })
    expect(opened(storage).getState().favourites).toEqual([])
  })
})

it('reads a version 13 save unchanged, and writes it as one an older app leaves alone', () => {
  const state = {
    collections: [
      {
        id: 'folder-1',
        kind: 'songs',
        name: 'Church',
        look: { picture: 'church', paint: 'grass' },
        parent: null,
        items: ['bz1'],
      },
    ],
    favourites: ['bz2'],
  }
  const storage = savedAt(13, state)
  expect(opened(storage).getState()).toMatchObject(state)
  saveNow()
  expect(JSON.parse(storage.getItem(LIBRARY_STORAGE_KEY) ?? '{}').version).toBeGreaterThan(13)
})

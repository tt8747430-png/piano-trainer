import { describe, expect, it } from 'vitest'
import { createMemoryStorage } from '@/shared/lib'
import { createLibraryStore, LIBRARY_STORAGE_KEY, LIBRARY_VERSION } from './store'
import { cardLooksGone, setlistsBecomeFolders, sortsRenamed } from './steps'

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
  it('makes each setlist an own folder of its songs', () => {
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

  it('reads a version-1 save forward, its setlists as folders', () => {
    const state = opened(savedAt(1, VERSION_1)).getState()
    expect(state.folders.map((folder) => [folder.id, folder.name, folder.songs])).toEqual([
      ['folder-1', 'Sunday', ['bz1', 'my-2']],
      ['folder-4', 'Warm-ups', ['hanon-1']],
    ])
    expect(state.favourites).toEqual(['bz3', 'my-2'])
    expect(state.nextFolder).toBe(5)
  })

  it.each([
    [2, VERSION_2, 'title'],
    [3, VERSION_3, 'played'],
    [4, VERSION_4, 'played'],
    [5, VERSION_5, 'played'],
    [6, VERSION_6, 'played'],
    [7, VERSION_7, 'title'],
    [8, VERSION_8, 'title'],
  ])('reads a version-%i save forward', (version, saved, sort) => {
    const state = opened(savedAt(version, saved)).getState()
    expect(state.folders.map((folder) => [folder.id, folder.songs])).toEqual([
      ['folder-2', ['bz1', 'bz2']],
    ])
    expect(state.home).toEqual(['my-1'])
    expect(state.archive.map((entry) => (entry.kind === 'song' ? entry.id : null))).toEqual([
      'my-3',
    ])
    expect(state.sort).toBe(sort)
  })

  it('merges a discarded save into the library kept since, and renames it', () => {
    const discarded = JSON.stringify({ state: VERSION_8, version: 8 })
    const storage = savedAt(LIBRARY_VERSION, {
      folders: [{ id: 'folder-1', name: 'New', picture: 'music', paint: 'sand', songs: ['bz2'] }],
      home: ['my-5'],
      favourites: ['bz9'],
      archive: [],
      trash: [],
      sort: 'played',
      direction: 'descending',
      nextFolder: 2,
    })
    storage.setItem(`${LIBRARY_STORAGE_KEY}.v8`, discarded)

    const store = opened(storage)
    const state = store.getState()

    expect(state.folders.map((folder) => [folder.id, folder.songs])).toEqual([
      ['folder-1', ['bz2']],
      ['folder-2', ['bz1']],
    ])
    expect(state.home).toEqual(['my-5', 'my-1'])
    expect(state.favourites).toEqual(['bz9', 'bz1'])
    expect(state.trash.map((song) => song.id)).toEqual(['my-4'])
    expect(state.sort).toBe('played')
    expect(state.nextFolder).toBe(3)
    expect(storage.getItem(`${LIBRARY_STORAGE_KEY}.v8`)).toBeNull()
    expect(storage.getItem(`${LIBRARY_STORAGE_KEY}.v8.recovered`)).toBe(discarded)

    store.setState({ favourites: [] })
    expect(opened(storage).getState().favourites).toEqual([])
  })
})

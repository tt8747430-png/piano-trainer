import { describe, expect, it } from 'vitest'
import { createLibraryStore, type LibraryCatalog } from '@/entities/library'
import { createMemoryStorage } from '@/shared/lib'
import { archiveSongs, restoreSongs } from './archive-songs'
import { makePlaylist } from './make-playlist'
import { restoreTrashed } from './restore-song'
import { trashSongs } from './trash-song'

const SONGS = ['aria', 'bourrée', 'chaconne', 'danse', 'étude']
const CATALOG: LibraryCatalog = { collections: [], keptSongs: SONGS }

function playlistOfSongs() {
  const store = createLibraryStore({
    storage: createMemoryStorage(),
    otherTabs: new EventTarget(),
  })
  const id = makePlaylist(store, CATALOG, { name: 'Recital' }, { songs: SONGS })
  const items = () => store.getState().collections.find((each) => each.id === id)?.items
  return { store, items }
}

const WAYS = [
  ['the Archive', archiveSongs, restoreSongs],
  ['the Trash', trashSongs, restoreTrashed],
] as const

describe.each(WAYS)('songs put in %s and taken out one by one', (_place, putAway, takeOut) => {
  it.each([
    [
      ['aria', 'bourrée', 'chaconne'],
      ['aria', 'bourrée', 'chaconne'],
    ],
    [
      ['chaconne', 'aria', 'bourrée'],
      ['bourrée', 'chaconne', 'aria'],
    ],
    [
      ['danse', 'bourrée'],
      ['danse', 'bourrée'],
    ],
    [
      ['bourrée', 'étude'],
      ['bourrée', 'étude'],
    ],
  ])('away %j, back %j: each stands where it stood', (away, back) => {
    const { store, items } = playlistOfSongs()
    for (const id of away) putAway(store, CATALOG, [id])
    for (const id of back) takeOut(store, CATALOG, [id])
    expect(items()).toEqual(SONGS)
  })
})

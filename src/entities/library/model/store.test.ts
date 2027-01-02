import { expect, it } from 'vitest'
import { createMemoryStorage } from '@/shared/lib'
import { savedLayout, wholeLibrary } from './arrangement'
import { libraryCatalog } from './catalog'
import { createLibraryStore, type LibraryState } from './store'
import { DEFAULT_PLAYLIST_LOOK, MOST_PLAYLISTS, type SongCollection } from './types'

const own = (number: number): SongCollection => ({
  id: `folder-${number}`,
  kind: 'songs',
  name: `Playlist ${number}`,
  look: DEFAULT_PLAYLIST_LOOK,
  parent: null,
  items: [],
})

function readBack(state: Partial<LibraryState>): LibraryState {
  const saving = { storage: createMemoryStorage(), otherTabs: new EventTarget() }
  createLibraryStore(saving).setState(state)
  return createLibraryStore(saving).getState()
}

const archived = (playlist: SongCollection, ...subplaylists: SongCollection[]) =>
  ({ kind: 'playlist', playlist, subplaylists, index: 0, at: 1 }) as const

it('keeps a playlist inside one that is both in the library and in the Archive, and every song', () => {
  const evening = { ...own(1), items: ['a', 'new'] }
  const inside = { ...own(2), parent: 'folder-1', items: ['b'] }
  const back = readBack({
    collections: [evening],
    playlistOrder: ['folder-1', 'folder-2'],
    archive: [archived({ ...own(1), items: ['a', 'c', 'd'] }, inside)],
    trash: [{ id: 'd', from: { playlist: 'folder-1', index: 2 }, at: 1 }],
  })
  expect(back.collections).toEqual([{ ...evening, items: ['a', 'new', 'c'] }, inside])
  expect(back.archive).toEqual([])
  expect(back.trash.map(({ id }) => id)).toEqual(['d'])
})

it('keeps what two archived copies of one playlist hold', () => {
  const back = readBack({
    archive: [
      archived({ ...own(1), items: ['a'] }, { ...own(2), parent: 'folder-1' }),
      archived({ ...own(1), items: ['a', 'b'] }, { ...own(3), parent: 'folder-1' }),
    ],
  })
  expect(back.archive).toEqual([
    archived(
      { ...own(1), items: ['a', 'b'] },
      { ...own(2), parent: 'folder-1' },
      { ...own(3), parent: 'folder-1' },
    ),
  ])
})

it('keeps every song of a long playlist, Archive and Trash, and every playlist two devices made', () => {
  const songs = (name: string) => Array.from({ length: 1200 }, (_, at) => `${name}-${at}`)
  const from = { playlist: null, index: 0 }
  const back = readBack({
    collections: [
      { ...own(1), items: songs('playlist') },
      ...Array.from({ length: MOST_PLAYLISTS }, (_, at) => own(at + 2)),
    ],
    home: songs('home'),
    archive: songs('archive').map((id) => ({ kind: 'song', id, from, at: 1 })),
    trash: songs('trash').map((id) => ({ id, from, at: 1 })),
  })
  expect(back.collections).toHaveLength(MOST_PLAYLISTS + 1)
  expect(
    [back.collections[0]?.items, back.home, back.archive, back.trash].map((list) => list?.length),
  ).toEqual([1200, 1200, 1200, 1200])
})

it('keeps the places in the app’s own playlists and an archived playlist beside the most playlists a learner can make', () => {
  const catalog = libraryCatalog([])
  const [first] = catalog.collections
  if (!first) throw new Error('The app has no playlists')
  const collections = Array.from({ length: MOST_PLAYLISTS - 1 }, (_, at) => own(at + 1))
  const layout = wholeLibrary(
    {
      collections,
      placements: [{ id: first.id, parent: 'folder-1', items: first.items.slice(0, 1) }],
      playlistOrder: [],
      home: [],
      archive: [
        { kind: 'playlist', playlist: own(MOST_PLAYLISTS), subplaylists: [], index: 0, at: 1 },
      ],
      trash: [],
    },
    catalog,
  )
  const back = readBack(savedLayout(layout))
  expect(back.collections).toHaveLength(MOST_PLAYLISTS - 1)
  expect(back.placements.find(({ id }) => id === first.id)).toMatchObject({ parent: 'folder-1' })
  expect(back.archive).toHaveLength(1)
})

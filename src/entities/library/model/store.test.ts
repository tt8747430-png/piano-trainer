import { expect, it } from 'vitest'
import { createMemoryStorage } from '@/shared/lib'
import { arrangeLibrary, savedLayout } from './arrangement'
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

it('keeps the places in the app’s own playlists and an archived playlist beside the most playlists a learner can make', () => {
  const catalog = libraryCatalog([])
  const [first] = catalog.collections
  if (!first) throw new Error('The app has no playlists')
  const collections = Array.from({ length: MOST_PLAYLISTS - 1 }, (_, at) => own(at + 1))
  const layout = arrangeLibrary(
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
  const back = readBack(savedLayout(layout, catalog))
  expect(back.collections).toHaveLength(MOST_PLAYLISTS - 1)
  expect(back.placements.find(({ id }) => id === first.id)).toMatchObject({ parent: 'folder-1' })
  expect(back.archive).toHaveLength(1)
})

import { expect, it } from 'vitest'
import { createLibraryStore } from '@/entities/library'
import { createMemoryStorage } from '@/shared/lib'
import { makePlaylist } from './make-playlist'
import { orderSongs } from './order'

it('keeps the order given to a playlist’s songs and shows the songs in it', () => {
  const catalog = { collections: [], keptSongs: ['waltz', 'march', 'air'] }
  const store = createLibraryStore({
    storage: createMemoryStorage(),
    otherTabs: new EventTarget(),
  })
  const concert = makePlaylist(store, catalog, { name: 'Concert' }, { songs: catalog.keptSongs })
  if (!concert) throw new Error('The playlist was not made')
  store.setState({ sort: 'title' })
  orderSongs(store, catalog, concert, ['air', 'waltz', 'march'])
  expect(store.getState().collections[0]?.items).toEqual(['air', 'waltz', 'march'])
  expect(store.getState().sort).toBe('playlist')
})

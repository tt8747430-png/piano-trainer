import { beforeEach, expect, it, vi } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import {
  createLibraryStore,
  libraryCatalog,
  arrangeLibrary,
  LibraryStoreProvider,
  placeIn,
} from '@/entities/library'
import {
  composeSongs,
  createPiecesStore,
  editableSongs,
  personalSongSource,
  PiecesStoreProvider,
  SongsProvider,
  type PieceId,
} from '@/entities/piece'
import { createRecordingsStore } from '@/entities/recording'
import { createTakesStore } from '@/entities/take'
import { allLocalesReady } from '@/shared/i18n'
import { createMemoryStorage } from '@/shared/lib'
import { deleteTrashed } from '../delete-trashed'
import { setSongDetails } from '../set-song-details'
import { setSongLook } from '../set-song-look'
import { songCollectionSource } from '../song-collections'
import { useLibraryActs } from './use-library-acts'

const said = vi.hoisted(() => vi.fn<(words: string, undo?: () => void) => void>())
vi.mock('@piano/ui', async (original) => ({
  ...(await original<typeof import('@piano/ui')>()),
  say: said,
  sayUndo: said,
}))

await allLocalesReady()
beforeEach(() => said.mockClear())

const MUSIC = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C F G C'],
} as const

const LOOK = { picture: 'music', paint: 'sky' } as const

const saving = () => ({ storage: createMemoryStorage(), otherTabs: new EventTarget() })

async function library(...titles: string[]) {
  const store = createLibraryStore(saving())
  const pieces = createPiecesStore(saving())
  const songs = composeSongs([personalSongSource(pieces)])
  const made = titles.map((title) => songs.making?.create(title, MUSIC) ?? title)
  const { making } = songCollectionSource(store, songs)
  const { result } = await renderHook(() => useLibraryActs(), {
    wrapper: ({ children }) => (
      <PiecesStoreProvider store={pieces}>
        <SongsProvider repository={songs}>
          <LibraryStoreProvider store={store}>{children}</LibraryStoreProvider>
        </SongsProvider>
      </PiecesStoreProvider>
    ),
  })
  const layout = () => arrangeLibrary(store.getState(), libraryCatalog(editableSongs(songs)))
  const playlist = (name: string, items: readonly PieceId[] = []) => {
    const id = making?.create({ name, look: LOOK, parent: null, items })
    const found = layout().playlists.find((each) => each.id === id)
    if (!found) throw new Error('A playlist can be made')
    return found
  }
  return { store, songs, made, acts: result.current, layout, playlist }
}

const undo = () => said.mock.lastCall?.[1]?.()

it('says once what came back from the archive, songs and playlists together', async () => {
  const { acts, layout, made, playlist } = await library('Silent Night')
  const [silent = ''] = made
  const playlists = [playlist('Morning'), playlist('Evening')]
  acts.archive([silent], playlists)
  expect(layout().archive).toHaveLength(3)
  said.mockClear()
  acts.restore([silent], playlists)
  expect(layout().archive).toHaveLength(0)
  expect(said).toHaveBeenCalledTimes(1)
})

it('puts a song back in its playlist when both come back from the archive together', async () => {
  const { acts, layout, made, playlist } = await library('Silent Night', 'Joy to the World')
  const [silent = ''] = made
  const hymns = playlist('Hymns', made)
  acts.archive([silent])
  acts.archive([], [hymns])
  acts.restore([silent], [hymns])
  expect(placeIn(layout(), silent)).toMatchObject({ playlist: hymns.id })
})

it('puts a song thrown away from the archive back in the archive on Undo', async () => {
  const { acts, layout, made } = await library('Silent Night')
  const [silent = ''] = made
  acts.archive([silent])
  acts.trash([silent])
  undo()
  expect(placeIn(layout(), silent)).toBe('archived')
})

it('counts only the songs that became favourites', async () => {
  const { acts, made } = await library('Silent Night', 'Joy to the World')
  acts.favourite(made.slice(0, 1), true)
  acts.favourite(made, true)
  expect(said.mock.lastCall?.[0]).toMatch(/^1 /)
})

it('forgets the tags and the picture of a song deleted for good', async () => {
  const { store, songs, acts, made } = await library('Silent Night')
  const [silent = ''] = made
  setSongDetails(store, silent, { tags: ['christmas'] })
  setSongLook(store, silent, LOOK)
  acts.trash([silent])
  deleteTrashed(
    { library: store, songs, takes: createTakesStore(), recordings: createRecordingsStore() },
    libraryCatalog(editableSongs(songs)),
    [silent],
  )
  expect(store.getState()).toMatchObject({ songDetails: {}, songLooks: {} })
})

it('leaves a song where it went since, when its move is undone', async () => {
  const { acts, layout, made, playlist, store } = await library('Silent Night', 'Joy to the World')
  const [silent = '', joy = ''] = made
  const hymns = playlist('Hymns')
  acts.move({ songs: made, playlists: [] }, hymns.id)
  const undoMove = said.mock.lastCall?.[1]
  store.setState(({ collections }) => ({
    collections: collections.map((each) => ({ ...each, items: [joy] })),
    archive: [{ kind: 'song', id: silent, from: { playlist: hymns.id, index: 0 }, at: 1 }],
  }))
  undoMove?.()
  expect(placeIn(layout(), silent)).toBe('archived')
  expect(placeIn(layout(), joy)).toMatchObject({ playlist: null })
})

it('leaves a playlist where it went since, when its move is undone', async () => {
  const { acts, layout, playlist } = await library()
  const [morning, evening, night] = [playlist('Morning'), playlist('Evening'), playlist('Night')]
  acts.move({ songs: [], playlists: [night.id] }, morning.id)
  const undoMove = said.mock.lastCall?.[1]
  acts.move({ songs: [], playlists: [night.id] }, evening.id)
  undoMove?.()
  expect(layout().playlists.find(({ id }) => id === night.id)?.parent).toBe(evening.id)
})

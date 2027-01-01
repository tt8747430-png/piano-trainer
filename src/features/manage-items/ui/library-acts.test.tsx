import { beforeEach, expect, it, vi } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import {
  createLibraryStore,
  libraryCatalog,
  arrangeLibrary,
  LibraryStoreProvider,
} from '@/entities/library'
import {
  composeSongs,
  createPiecesStore,
  editableSongs,
  personalSongSource,
  PiecesStoreProvider,
  SongsProvider,
} from '@/entities/piece'
import { allLocalesReady } from '@/shared/i18n'
import { songCollectionSource } from '../song-collections'
import { useLibraryActs } from './use-library-acts'

const said = vi.hoisted(() => vi.fn<(words: string) => void>())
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

it('says once what came back from the archive, songs and playlists together', async () => {
  const library = createLibraryStore()
  const pieces = createPiecesStore()
  const songs = composeSongs([personalSongSource(pieces)])
  const song = songs.making?.create('Silent Night', MUSIC)
  const { making } = songCollectionSource(library, songs)
  const [morning, evening] = ['Morning', 'Evening'].map((name) =>
    making?.create({ name, look: { picture: 'music', paint: 'sky' }, parent: null }),
  )
  if (!song || !morning || !evening) throw new Error('A song and two playlists can be made')
  const { result } = await renderHook(() => useLibraryActs(), {
    wrapper: ({ children }) => (
      <PiecesStoreProvider store={pieces}>
        <SongsProvider repository={songs}>
          <LibraryStoreProvider store={library}>{children}</LibraryStoreProvider>
        </SongsProvider>
      </PiecesStoreProvider>
    ),
  })
  const layout = () => arrangeLibrary(library.getState(), libraryCatalog(editableSongs(songs)))
  const playlists = layout().playlists.filter(({ id }) => [morning, evening].includes(id))
  result.current.archive([song], playlists)
  expect(layout().archive).toHaveLength(3)
  said.mockClear()
  result.current.restore([song], playlists)
  expect(layout().archive).toHaveLength(0)
  expect(said).toHaveBeenCalledTimes(1)
})

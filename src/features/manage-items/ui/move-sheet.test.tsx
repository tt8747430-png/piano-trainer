import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import {
  CollectionsProvider,
  composeCollections,
  createLibraryStore,
  LibraryStoreProvider,
} from '@/entities/library'
import {
  catalogSongSource,
  composeSongs,
  createPiecesStore,
  personalSongSource,
  PiecesStoreProvider,
  SongsProvider,
} from '@/entities/piece'
import { allLocalesReady } from '@/shared/i18n'
import { SignedOut } from '@/shared/lib/account/testing/signed-out'
import '@/styles/index.css'
import { songCollectionSource } from '../song-collections'
import { MoveSheet } from './MoveSheet'

await allLocalesReady()

const MUSIC = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C F G C'],
} as const

it('offers only the playlists a song can go into', async () => {
  const library = createLibraryStore()
  const pieces = createPiecesStore()
  const songs = composeSongs([catalogSongSource, personalSongSource(pieces)])
  const song = songs.making?.create('Jingle Bells', MUSIC)
  if (!song) throw new Error('A song can be made')
  const playlists = composeCollections([songCollectionSource(library, songs)])
  const [mine, builtIn] = ['Evening', 'Hymns'].map((name) =>
    playlists.making?.create({ name, look: { picture: 'music', paint: 'sky' }, parent: null }),
  )
  await render(
    <SignedOut>
      <PiecesStoreProvider store={pieces}>
        <SongsProvider repository={songs}>
          <LibraryStoreProvider store={library}>
            <CollectionsProvider
              repositories={{
                songs: {
                  ...playlists,
                  editing: (id) => (id === builtIn ? undefined : playlists.editing(id)),
                },
                exercises: composeCollections([]),
                accompaniment: composeCollections([]),
                progressions: composeCollections([]),
                voicings: composeCollections([]),
              }}
            >
              <MoveSheet
                moving={{ songs: [song], playlists: [] }}
                what="Jingle Bells"
                onOpenChange={() => {}}
              />
            </CollectionsProvider>
          </LibraryStoreProvider>
        </SongsProvider>
      </PiecesStoreProvider>
    </SignedOut>,
  )
  expect(mine).toBeDefined()
  await expect.element(page.getByRole('button', { name: 'Evening' })).toBeVisible()
  await expect.element(page.getByRole('button', { name: 'No playlist Here' })).toBeVisible()
  expect(page.getByRole('button', { name: 'Hymns' }).elements()).toHaveLength(0)
})

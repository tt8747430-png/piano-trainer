import { expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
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

async function openSheet(moves: 'song' | 'Evening', onMoved = () => {}) {
  const library = createLibraryStore()
  const pieces = createPiecesStore()
  const songs = composeSongs([catalogSongSource, personalSongSource(pieces)])
  const song = songs.making?.create('Jingle Bells', MUSIC)
  if (!song) throw new Error('A song can be made')
  const playlists = composeCollections([songCollectionSource(library, songs)])
  const [mine, builtIn] = ['Evening', 'Hymns'].map((name) =>
    playlists.making?.create({ name, look: { picture: 'music', paint: 'sky' }, parent: null }),
  )
  if (!mine) throw new Error('A playlist can be made')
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
                moving={
                  moves === 'song'
                    ? { songs: [song], playlists: [] }
                    : { songs: [], playlists: [mine] }
                }
                what="Jingle Bells"
                onOpenChange={() => {}}
                onMoved={onMoved}
              />
            </CollectionsProvider>
          </LibraryStoreProvider>
        </SongsProvider>
      </PiecesStoreProvider>
    </SignedOut>,
  )
}

it('offers only the playlists a song can go into', async () => {
  await openSheet('song')
  await expect.element(page.getByRole('button', { name: 'Evening' })).toBeVisible()
  await expect.element(page.getByRole('button', { name: 'No playlist Here' })).toBeVisible()
  expect(page.getByRole('button', { name: 'Hymns' }).elements()).toHaveLength(0)
})

it('leaves a playlist out of the places it can move to', async () => {
  await openSheet('Evening')
  await expect.element(page.getByRole('button', { name: 'New playlist' })).toBeVisible()
  expect(page.getByRole('button', { name: /Evening/ }).elements()).toHaveLength(0)
})

it('says a song moved only once a playlist is chosen', async () => {
  const onMoved = vi.fn()
  await openSheet('song', onMoved)
  await expect.element(page.getByRole('button', { name: 'Evening' })).toBeVisible()
  await userEvent.keyboard('{Escape}')
  expect(onMoved).not.toHaveBeenCalled()
  await page.getByRole('button', { name: 'Evening' }).click()
  expect(onMoved).toHaveBeenCalledOnce()
})

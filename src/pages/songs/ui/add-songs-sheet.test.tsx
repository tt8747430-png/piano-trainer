import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { expect, it, vi } from 'vitest'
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
import { createProgressStore, ProgressStoreProvider } from '@/entities/progress'
import { songCollectionSource } from '@/features/manage-items'
import { allLocalesReady } from '@/shared/i18n'
import { SignedOut } from '@/shared/lib/account/testing/signed-out'
import '@/styles/index.css'
import { AddSongsSheet } from './AddSongsSheet'

await allLocalesReady()

const MUSIC = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C F G C'],
} as const

const opened = async () => {
  const library = createLibraryStore()
  const pieces = createPiecesStore()
  const songs = composeSongs([catalogSongSource, personalSongSource(pieces)])
  const [jingle, london] = ['Jingle Bells', 'London Bridge', 'Silent Night'].map((title) =>
    songs.making?.create(title, MUSIC),
  )
  const playlists = composeCollections([songCollectionSource(library, songs)])
  const evening = playlists.making?.create({
    name: 'Evening',
    look: { picture: 'music', paint: 'sky' },
    parent: null,
  })
  if (!evening) throw new Error('A playlist can be made')
  const onClose = vi.fn<() => void>()
  const root = createRootRoute({
    component: () => <AddSongsSheet to={evening} onClose={onClose} />,
  })
  const router = createRouter({
    routeTree: root,
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  await render(
    <SignedOut>
      <ProgressStoreProvider store={createProgressStore()}>
        <PiecesStoreProvider store={pieces}>
          <SongsProvider repository={songs}>
            <LibraryStoreProvider store={library}>
              <CollectionsProvider
                repositories={{
                  songs: playlists,
                  exercises: composeCollections([]),
                  accompaniment: composeCollections([]),
                  progressions: composeCollections([]),
                  voicings: composeCollections([]),
                }}
              >
                <RouterProvider router={router} />
              </CollectionsProvider>
            </LibraryStoreProvider>
          </SongsProvider>
        </PiecesStoreProvider>
      </ProgressStoreProvider>
    </SignedOut>,
  )
  const inIt = () => library.getState().collections.find(({ id }) => id === evening)?.items
  return { inIt, onClose, jingle, london }
}

it('puts the songs you check into the playlist you came from', async () => {
  const { inIt, onClose, jingle, london } = await opened()
  await expect.element(page.getByRole('button', { name: 'Choose songs' })).toBeDisabled()
  await page.getByRole('searchbox').fill('jingle')
  await expect
    .poll(() => page.getByRole('checkbox', { name: /Jingle Bells/ }).elements().length)
    .toBe(1)
  await page.getByRole('checkbox', { name: /Jingle Bells/ }).click()
  await page.getByRole('searchbox').fill('london')
  await expect
    .poll(() => page.getByRole('checkbox', { name: /London Bridge/ }).elements().length)
    .toBe(1)
  await page.getByRole('checkbox', { name: /London Bridge/ }).click()
  await page.getByRole('button', { name: 'Add 2 songs' }).click()
  expect(onClose).toHaveBeenCalledOnce()
  await vi.waitFor(() => expect(inIt()).toEqual([jingle, london]))
})

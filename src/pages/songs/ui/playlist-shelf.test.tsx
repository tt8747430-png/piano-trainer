import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { expect, it } from 'vitest'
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
import { createProgressStore, ProgressStoreProvider } from '@/entities/progress'
import { songCollectionSource } from '@/features/manage-items'
import { allLocalesReady } from '@/shared/i18n'
import { NoGroups } from '@/shared/lib/groups/testing/no-groups'
import { SignedOut } from '@/shared/lib/account/testing/signed-out'
import '@/styles/index.css'
import { PlaylistShelf } from './PlaylistShelf'

await allLocalesReady()

const opened = async () => {
  const library = createLibraryStore()
  const pieces = createPiecesStore()
  const songs = composeSongs([catalogSongSource, personalSongSource(pieces)])
  const playlists = composeCollections([songCollectionSource(library, songs)])
  for (const name of ['Slow', 'Fast', 'Mixed'])
    playlists.making?.create({ name, look: { picture: 'music', paint: 'sky' }, parent: null })
  const root = createRootRoute({
    component: () => <PlaylistShelf look="rows" />,
  })
  const router = createRouter({
    routeTree: root,
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  await render(
    <SignedOut>
      <NoGroups>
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
      </NoGroups>
    </SignedOut>,
  )
  return () => library.getState().collections.map(({ name }) => name)
}

it('puts the playlists in the learner’s own order with the keys', async () => {
  const order = await opened()
  expect(order()).toEqual(['Slow', 'Fast', 'Mixed'])
  await page.getByRole('button', { name: 'Edit' }).click()
  const handle = page.getByRole('button', { name: 'Move Slow' })
  await expect.element(handle).toBeVisible()
  handle.element().focus()
  await userEvent.keyboard(' ')
  await expect.poll(() => document.body.textContent).toContain('Picked up Slow')
  await userEvent.keyboard('{ArrowDown}')
  await expect.poll(() => document.body.textContent).toContain('Slow is at place 4')
  await userEvent.keyboard(' ')
  await expect.poll(order).toEqual(['Fast', 'Slow', 'Mixed'])
  await page.getByRole('button', { name: 'Done' }).click()
  await expect.element(page.getByRole('link', { name: /Fast/ })).toBeVisible()
})

it('keeps every row where it stands when Edit is pressed', async () => {
  await opened()
  const places = () =>
    ['Favourites', 'Slow', 'Mixed', 'Groups'].map((name) =>
      Math.round(page.getByText(name, { exact: true }).element().getBoundingClientRect().top),
    )
  await expect.element(page.getByText('Mixed', { exact: true })).toBeVisible()
  const before = places()
  await page.getByRole('button', { name: 'Edit' }).click()
  await expect.element(page.getByRole('button', { name: 'Move Mixed' })).toBeVisible()
  expect(places()).toEqual(before)
})

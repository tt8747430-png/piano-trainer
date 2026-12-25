import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { useState } from 'react'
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
import { createProgressStore, ProgressStoreProvider } from '@/entities/progress'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { songCollectionSource } from '@/features/manage-items'
import { allLocalesReady } from '@/shared/i18n'
import { SignedOut } from '@/shared/lib/account/testing/signed-out'
import { NoGroups } from '@/shared/lib/groups/testing/no-groups'
import '@/styles/index.css'
import { Sidebar } from './Sidebar'

await allLocalesReady()

const PLAYLISTS = Array.from({ length: 24 }, (_, index) => `Evening ${index + 1}`)

function Shown({ folded }: { folded: boolean }) {
  const [now, setNow] = useState(folded)
  return <Sidebar folded={now} onToggle={() => setNow(!now)} />
}

const opened = async ({ folded = false, at = '/songs' } = {}) => {
  const library = createLibraryStore()
  const songs = composeSongs([catalogSongSource, personalSongSource(createPiecesStore())])
  const playlists = composeCollections([songCollectionSource(library, songs)])
  const ids = PLAYLISTS.map((name) =>
    playlists.making?.create({ name, look: { picture: 'music', paint: 'sky' }, parent: null }),
  )
  const inside = playlists.making?.create({
    name: 'Encores',
    look: { picture: 'music', paint: 'sky' },
    parent: ids[0] ?? null,
  })
  const root = createRootRoute({ component: () => <Shown folded={folded} /> })
  const routeTree = root.addChildren(
    ['/', '/songs', '/songs/playlists/$playlistId', '/practice'].map((path) =>
      createRoute({ getParentRoute: () => root, path }),
    ),
  )
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({
      initialEntries: [at.replace('FIRST', String(ids[0])).replace('INSIDE', String(inside))],
    }),
  })
  await render(
    <SignedOut>
      <SettingsStoreProvider store={createSettingsStore()}>
        <ProgressStoreProvider store={createProgressStore()}>
          <PiecesStoreProvider store={createPiecesStore()}>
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
                  <NoGroups>
                    <RouterProvider router={router} />
                  </NoGroups>
                </CollectionsProvider>
              </LibraryStoreProvider>
            </SongsProvider>
          </PiecesStoreProvider>
        </ProgressStoreProvider>
      </SettingsStoreProvider>
    </SignedOut>,
  )
  await expect.element(page.getByRole('link', { name: 'Songs', exact: true })).toBeVisible()
  return router
}

const currents = () =>
  page
    .getByRole('link')
    .elements()
    .filter((link) => link.getAttribute('aria-current') === 'page')
    .map((link) => link.textContent)

it('keeps every place in sight however many playlists there are', async () => {
  await page.viewport(1200, 700)
  await opened()
  const lists = document.querySelector('[data-slot=sidebar-lists]')
  if (!lists) throw new Error('The lists are shown')
  expect(lists.scrollHeight).toBeGreaterThan(lists.clientHeight)
  lists.scrollTop = lists.scrollHeight
  for (const name of ['Learn', 'Songs', 'Explore', 'Practice'])
    await expect.element(page.getByRole('link', { name, exact: true })).toBeInViewport()
  await expect.element(page.getByRole('button', { name: 'Sign in' })).toBeInViewport()
})

it('shows the playlists outside Songs too', async () => {
  await page.viewport(1200, 700)
  await opened({ at: '/practice' })
  await expect.element(page.getByRole('link', { name: 'Evening 1', exact: true })).toBeVisible()
  expect(currents()).toEqual(['Practice'])
})

it('marks one place: the open playlist, or Songs when its list is folded', async () => {
  await page.viewport(1200, 700)
  await opened({ at: '/songs/playlists/FIRST' })
  expect(currents()).toEqual(['Evening 1'])
  await page.getByRole('button', { name: 'Playlists', exact: true }).click()
  await expect.poll(currents).toEqual(['Songs'])
})

it('marks the playlist around the one that is open', async () => {
  await page.viewport(1200, 700)
  await opened({ at: '/songs/playlists/INSIDE' })
  expect(currents()).toEqual(['Evening 1'])
})

it('opens the same playlists from the folded sidebar, and closes them on the way', async () => {
  await page.viewport(1200, 700)
  const router = await opened({ folded: true })
  await expect
    .element(page.getByRole('link', { name: 'Evening 1', exact: true }))
    .not.toBeInTheDocument()
  await page.getByRole('button', { name: 'Recents and playlists' }).click()
  await page.getByRole('link', { name: 'Evening 1', exact: true }).click()
  await expect.poll(() => router.state.location.pathname).toMatch(/^\/songs\/playlists\//)
  await expect.element(page.getByRole('dialog')).not.toBeInTheDocument()
})

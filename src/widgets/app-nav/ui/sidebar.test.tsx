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
import { allLocalesReady, i18n } from '@/shared/i18n'
import { SignedOut } from '@/shared/lib/account/testing/signed-out'
import { signedOut } from '@/shared/lib/account/testing/ports'
import { NoGroups } from '@/shared/lib/groups/testing/no-groups'
import '@/styles/index.css'
import { Sidebar } from './Sidebar'

await allLocalesReady()

const PLAYLISTS = Array.from({ length: 24 }, (_, index) => `Evening ${index + 1}`)

function Shown({ folded }: { folded: boolean }) {
  const [now, setNow] = useState(folded)
  return <Sidebar folded={now} onFold={setNow} />
}

const opened = async ({ folded = false, at = '/songs', auth = signedOut } = {}) => {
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
    [
      '/',
      '/songs',
      '/songs/playlists/$playlistId',
      '/songs/public/$itemId',
      '/practice',
      '/play/jam',
      '/play/exercise/$exerciseId',
      '/profile',
      '/glossary',
      '/check',
    ].map((path) => createRoute({ getParentRoute: () => root, path })),
  )
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({
      initialEntries: [at.replace('FIRST', String(ids[0])).replace('INSIDE', String(inside))],
    }),
  })
  await render(
    <SignedOut auth={auth}>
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

it('holds the places, Settings and Sign in, and no playlists', async () => {
  await page.viewport(1200, 700)
  await opened()
  for (const name of ['Learn', 'Songs', 'Explore', 'Practice', 'Profile', 'Settings', 'Sign in'])
    await expect.element(page.getByRole('link', { name, exact: true })).toBeInViewport()
  await expect
    .element(page.getByRole('link', { name: 'Evening 1', exact: true }))
    .not.toBeInTheDocument()
})

it('offers neither Sign in nor Profile until it knows who is here', async () => {
  await page.viewport(1200, 700)
  await opened({ auth: { ...signedOut, current: () => new Promise(() => undefined) } })
  for (const name of ['Sign in', 'Profile'])
    await expect.element(page.getByRole('link', { name, exact: true })).not.toBeInTheDocument()
})

it('shows who was here last until it knows who is here now', async () => {
  await page.viewport(1200, 700)
  localStorage.setItem(
    'pt-last-identity',
    JSON.stringify({ account: 'learner', name: 'Clara Wieck', avatar: null }),
  )
  await opened({ auth: { ...signedOut, current: () => new Promise(() => undefined) } })
  await expect.element(page.getByText('Clara Wieck')).toBeVisible()
  localStorage.removeItem('pt-last-identity')
})

it('marks Songs while a playlist is open', async () => {
  await page.viewport(1200, 700)
  await opened({ at: '/songs/playlists/INSIDE' })
  expect(currents()).toEqual(['Songs'])
})

it('marks Explore while a song found there is open', async () => {
  await page.viewport(1200, 700)
  await opened({ at: '/songs/public/found' })
  expect(currents()).toEqual(['Explore'])
})

it('marks Profile while a guest is on it', async () => {
  await page.viewport(1200, 700)
  await opened({ at: '/profile' })
  expect(currents()).toEqual(['Profile'])
})

it('marks Learn while the glossary is open', async () => {
  await page.viewport(1200, 700)
  await opened({ at: '/glossary' })
  expect(currents()).toEqual(['Learn'])
})

it.each(['/play/jam', '/play/exercise/hanon', '/check'])(
  'marks Practice while %s is open',
  async (at) => {
    await page.viewport(1200, 700)
    await opened({ at })
    expect(currents()).toEqual(['Practice'])
  },
)

it('names its places when folded', async () => {
  await page.viewport(1200, 700)
  await opened({ folded: true, at: '/practice' })
  expect(currents()).toEqual(['Practice'])
  await expect.element(page.getByRole('link', { name: 'Sign in' })).toBeInViewport()
})

it('names every place with the words the shell itself loads', async () => {
  const words: unknown = i18n.getResourceBundle('en', 'songs')
  i18n.removeResourceBundle('en', 'songs')
  try {
    await opened()
    await expect.element(page.getByRole('link', { name: 'Explore', exact: true })).toBeVisible()
  } finally {
    i18n.addResourceBundle('en', 'songs', words)
  }
})

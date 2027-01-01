import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createLibraryStore, LibraryStoreProvider } from '@/entities/library'
import { catalogPatterns, PatternsProvider } from '@/entities/pattern'
import {
  composeSongs,
  createPiecesStore,
  personalSongSource,
  PiecesStoreProvider,
  readSharedSong,
  SongsProvider,
} from '@/entities/piece'
import { createProgressStore, ProgressStoreProvider } from '@/entities/progress'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { createSupabasePublicLibrary, type PublicLibrary } from '@/shared/api/public-library'
import { allLocalesReady } from '@/shared/i18n'
import { UpProvider } from '@/shared/lib'
import { SignedIn } from '@/shared/lib/account/testing/signed-in'
import { PublicLibraryProvider } from '@/shared/lib/public-library'
import '@/styles/index.css'
import { PublicSongPage } from './PublicSongPage'

vi.mock('@/widgets/score-view', () => ({ SongPreview: () => null, PatternPreview: () => null }))

await allLocalesReady()

const MOON = {
  title: 'Moon',
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C G F C'],
}

it('takes a copy back out of Trash instead of making a second one', async () => {
  const pieces = createPiecesStore()
  const library = createLibraryStore()
  const songs = composeSongs([personalSongSource(pieces)])
  const shared = readSharedSong(MOON)
  if (!shared) throw new Error('The song cannot be read')
  const copy = songs.making?.add(shared, { publicId: 'moon' }) ?? ''
  library.setState({ trash: [{ id: copy, at: 1, from: { playlist: null, index: 0 } }] })
  const answers: PublicLibrary = {
    ...createSupabasePublicLibrary(() => Promise.reject(new Error('No server in a test'))),
    item: () =>
      Promise.resolve({
        ok: true,
        value: {
          entry: {
            id: 'moon',
            kind: 'song',
            title: 'Moon',
            authorName: 'Ana',
            authorAvatar: null,
            saves: 0,
            publishedAt: '2026-12-01',
            rating: null,
            meta: {},
          },
          body: MOON,
        },
      }),
  }
  const root = createRootRoute()
  const shell = createRoute({ getParentRoute: () => root, id: 'shell' })
  const router = createRouter({
    history: createMemoryHistory({ initialEntries: ['/songs/public/moon'] }),
    routeTree: root.addChildren([
      shell.addChildren([
        createRoute({
          getParentRoute: () => shell,
          path: '/songs/public/$itemId',
          component: () => (
            <UpProvider findUp={() => ({ to: '/songs' })}>
              <PublicSongPage />
            </UpProvider>
          ),
        }),
      ]),
    ]),
  })
  await render(
    <SettingsStoreProvider store={createSettingsStore()}>
      <ProgressStoreProvider store={createProgressStore()}>
        <PiecesStoreProvider store={pieces}>
          <SongsProvider repository={songs}>
            <LibraryStoreProvider store={library}>
              <PatternsProvider repository={catalogPatterns}>
                <SignedIn>
                  <PublicLibraryProvider library={answers}>
                    <RouterProvider router={router} />
                  </PublicLibraryProvider>
                </SignedIn>
              </PatternsProvider>
            </LibraryStoreProvider>
          </SongsProvider>
        </PiecesStoreProvider>
      </ProgressStoreProvider>
    </SettingsStoreProvider>,
  )
  await page.getByRole('button', { name: 'Add to my library' }).click()
  await expect.element(page.getByRole('button', { name: 'Open in my library' })).toBeVisible()
  expect(library.getState().trash).toEqual([])
  expect(pieces.getState().songs).toHaveLength(1)
})

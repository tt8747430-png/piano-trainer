import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import {
  BROWSED_MOST,
  createSupabasePublicLibrary,
  type PublicEntry,
  type PublicLibrary,
} from '@/shared/api/public-library'
import { allLocalesReady } from '@/shared/i18n'
import { SignedIn } from '@/shared/lib/account/testing/signed-in'
import { PublicLibraryProvider } from '@/shared/lib/public-library'
import { PageToolbarHost } from '@piano/ui'
import '@/styles/index.css'
import type { SongsHome } from '../model/explore-view'
import { ExploreScreen } from './ExploreScreen'
import { FRESH } from './songs-fresh'

await allLocalesReady()

const by = (authorId: string, title: string): PublicEntry => ({
  id: title,
  kind: 'song',
  title,
  authorId,
  authorName: 'Clara',
  authorAvatar: null,
  saves: 0,
  publishedAt: '2026-12-01T00:00:00Z',
  rating: null,
  meta: {},
})
const SONGS = [by('first', 'Nocturne'), by('first', 'Waltz'), by('second', 'Lullaby')]

const libraryOf = (there: readonly PublicEntry[]): PublicLibrary => ({
  ...createSupabasePublicLibrary(() => Promise.reject(new Error('No server in a test'))),
  browse: ({ author }) =>
    Promise.resolve({
      ok: true,
      value: there.filter((song) => !author || song.authorId === author),
    }),
})

async function open(start: SongsHome, songsThere = SONGS) {
  const root = createRootRoute()
  const songs = createRoute({
    getParentRoute: () => root,
    path: '/songs',
    validateSearch: (raw: Partial<SongsHome>): SongsHome => ({ ...start, ...raw }),
    component: function Explore() {
      return <ExploreScreen home={songs.useSearch()} />
    },
  })
  const router = createRouter({
    routeTree: root.addChildren([songs]),
    history: createMemoryHistory({ initialEntries: ['/songs'] }),
  })
  await render(
    <SignedIn>
      <PublicLibraryProvider library={libraryOf(songsThere)}>
        <PageToolbarHost>
          <RouterProvider router={router} />
        </PageToolbarHost>
      </PublicLibraryProvider>
    </SignedIn>,
  )
}

it('keeps two people of one name apart, each with their own songs', async () => {
  await open({ ...FRESH, view: 'explore', kind: 'people' })
  const people = page.getByRole('list', { name: 'People who publish' }).getByRole('listitem')
  await expect.element(people.first().getByText('2 songs')).toBeVisible()
  await expect.element(people.last().getByText('1 song')).toBeVisible()
  await people.last().getByRole('link').click()
  await expect.element(page.getByText('Lullaby')).toBeVisible()
  await expect.element(page.getByText('Nocturne')).not.toBeInTheDocument()
  await expect.element(page.getByRole('button', { name: 'Remove By Clara' })).toBeVisible()
})

it('says so when only the first hundred songs are listed', async () => {
  const many = Array.from({ length: BROWSED_MOST }, (_, i) => by('first', `Study ${i}`))
  await open({ ...FRESH, view: 'explore' }, many)
  await expect.element(page.getByText('Showing the first 100.', { exact: false })).toBeVisible()
})

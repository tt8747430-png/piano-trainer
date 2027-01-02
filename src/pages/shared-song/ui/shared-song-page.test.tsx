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
import {
  composeSongs,
  createPiecesStore,
  personalSongSource,
  PiecesStoreProvider,
  SongsProvider,
} from '@/entities/piece'
import { songLinkData } from '@/features/share'
import { allLocalesReady } from '@/shared/i18n'
import { createMemoryStorage, UpProvider } from '@/shared/lib'
import '@/styles/index.css'
import { SharedSongPage } from './SharedSongPage'

vi.mock('@/widgets/score-view', () => ({ SongPreview: () => null }))

await allLocalesReady()

const MUSIC = { key: 'C', meter: '4/4', tempo: 80, pattern: 'r1', lines: ['{verse} C G'] } as const

async function opened(address: string) {
  const songs = composeSongs([
    personalSongSource(
      createPiecesStore({ storage: createMemoryStorage(), otherTabs: new EventTarget() }),
    ),
  ])
  const root = createRootRoute()
  const shell = createRoute({ getParentRoute: () => root, id: 'shell' })
  const router = createRouter({
    history: createMemoryHistory({ initialEntries: [address] }),
    routeTree: root.addChildren([
      shell.addChildren([
        createRoute({
          getParentRoute: () => shell,
          path: '/songs/shared',
          component: () => (
            <UpProvider findUp={() => ({ to: '/songs' })}>
              <SharedSongPage />
            </UpProvider>
          ),
        }),
      ]),
    ]),
  })
  await render(
    <PiecesStoreProvider
      store={createPiecesStore({ storage: createMemoryStorage(), otherTabs: new EventTarget() })}
    >
      <SongsProvider repository={songs}>
        <RouterProvider router={router} />
      </SongsProvider>
    </PiecesStoreProvider>,
  )
}

it.each([
  ['a link', '/songs/shared#'],
  ['a link sent before the song moved behind the #', '/songs/shared?song='],
])('opens the song of %s', async (_, before) => {
  const data = await songLinkData({ title: 'Moon', music: MUSIC })
  await opened(`${before}${data ?? ''}`)
  await expect.element(page.getByRole('heading', { name: 'Moon' })).toBeVisible()
  await expect.element(page.getByRole('button', { name: 'Add to the library' })).toBeVisible()
})

import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { RotateCcw, Trash2 } from 'lucide-react'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createLibraryStore, LibraryStoreProvider, type ShelvedPlaylist } from '@/entities/library'
import {
  catalogSongSource,
  composeSongs,
  createPiecesStore,
  PiecesStoreProvider,
  SongsProvider,
} from '@/entities/piece'
import { keepContent } from '@/shared/api/content'
import { allLocalesReady } from '@/shared/i18n'
import { FloatingHost } from '@/shared/ui'
import '@/styles/index.css'
import { ShelfList, type ShelfItem } from './ShelfList'

await allLocalesReady()

const playlist = (id: string, name: string): ShelvedPlaylist => ({
  id,
  name,
  look: { picture: 'music', paint: 'sky' },
  parent: null,
  items: [],
})

const ITEMS: ShelfItem[] = [
  ['a', 'Evening songs'],
  ['b', 'Morning songs'],
  ['c', 'Exercises'],
].map(([id = '', name = '']) => ({
  key: `playlist:${id}`,
  entry: { kind: 'playlist', playlist: playlist(id, name), at: 0, subplaylists: [], index: 0 },
  at: 0,
  actions: [],
}))

beforeEach(() => keepContent([]))
afterEach(() => keepContent([]))

async function opened(address: string) {
  const restored: string[][] = []
  const lost: string[][] = []
  const pieces = createPiecesStore()
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => (
        <ShelfList
          title="Archive"
          when="Archived"
          search="Search the Archive"
          items={ITEMS}
          count="3 items"
          empty={null}
          back={<span />}
          acts={{
            restoreIcon: RotateCcw,
            restore: (keys) => restored.push([...keys]),
            loss: {
              label: 'Delete',
              allLabel: 'Delete all',
              icon: Trash2,
              can: (keys) => keys.length > 0,
              run: (keys, done) => {
                lost.push([...keys])
                done()
              },
            },
          }}
        />
      ),
    }),
    history: createMemoryHistory({ initialEntries: [address] }),
  })
  await render(
    <PiecesStoreProvider store={pieces}>
      <SongsProvider repository={composeSongs([catalogSongSource])}>
        <LibraryStoreProvider store={createLibraryStore()}>
          <FloatingHost screen="archive">
            <RouterProvider router={router} />
          </FloatingHost>
        </LibraryStoreProvider>
      </SongsProvider>
    </PiecesStoreProvider>,
  )
  return { router, restored, lost }
}

it('keeps the search in the address, so a reload keeps it', async () => {
  const { router } = await opened('/?q=songs')
  await expect.element(page.getByRole('searchbox')).toHaveValue('songs')
  expect(page.getByText('Exercises').elements()).toHaveLength(0)
  await page.getByRole('searchbox').fill('even')
  await expect.poll(() => router.state.location.search).toEqual({ q: 'even' })
})

it('takes only the rows the search found when none is ticked', async () => {
  const { restored, lost } = await opened('/?q=songs')
  await page.getByRole('button', { name: 'Select' }).click()
  await page.getByRole('button', { name: 'Delete all' }).click()
  expect(lost).toEqual([['playlist:a', 'playlist:b']])
  await page.getByRole('button', { name: 'Select' }).click()
  await page.getByRole('button', { name: 'Restore all' }).click()
  expect(restored).toEqual([['playlist:a', 'playlist:b']])
})

it('says so when the search finds nothing, and clears it', async () => {
  const { router } = await opened('/?q=waltz')
  await expect.element(page.getByText('No songs or playlists match “waltz”')).toBeVisible()
  await page.getByRole('button', { name: 'Clear search' }).last().click()
  await expect.element(page.getByText('Exercises')).toBeVisible()
  expect(router.state.location.search).toEqual({ q: '' })
})

import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { RotateCcw, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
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
  type ChartPiece,
} from '@/entities/piece'
import { createProgressStore, ProgressStoreProvider } from '@/entities/progress'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { keepContent } from '@/shared/api/content'
import { allLocalesReady } from '@/shared/i18n'
import { PageToolbarHost } from '@piano/ui'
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

const SONG: ChartPiece = {
  id: 'moon',
  kind: 'song',
  title: 'Au clair de la lune',
  titleEn: 'By the Light of the Moon',
  credits: [{ role: 'music', names: 'A. Composer' }],
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C G F C'],
}

const ARCHIVED_SONG: ShelfItem = {
  key: 'song:moon',
  entry: { kind: 'song', id: SONG.id, from: { playlist: null, index: 0 }, at: 0 },
  at: 0,
  actions: [],
}

const SONGS = [SONG]

beforeEach(() => keepContent([]))
afterEach(() => keepContent([]))

async function opened(address: string, items = ITEMS) {
  const restored: string[][] = []
  const lost: string[][] = []
  const pieces = createPiecesStore()
  const holding: { empty: () => void } = { empty: () => undefined }
  const Shelf = () => {
    const [held, setHeld] = useState(items)
    useEffect(() => {
      holding.empty = () => setHeld([])
    }, [])
    return (
      <ShelfList
        title="Archive"
        when="Archived"
        search="Search the Archive"
        items={held}
        countOf={(count) => `${count} items`}
        empty={null}
        back
        acts={{
          restoreIcon: RotateCcw,
          restore: (keys) => restored.push([...keys]),
          loss: {
            label: 'Delete',
            allLabel: 'Delete all',
            icon: Trash2,
            run: (keys, done) => {
              lost.push([...keys])
              done()
            },
          },
        }}
      />
    )
  }
  const router = createRouter({
    routeTree: createRootRoute({ component: Shelf }),
    history: createMemoryHistory({ initialEntries: [address] }),
  })
  await render(
    <SettingsStoreProvider store={createSettingsStore()}>
      <ProgressStoreProvider store={createProgressStore()}>
        <PiecesStoreProvider store={pieces}>
          <SongsProvider
            repository={composeSongs([
              { items: () => SONGS, subscribe: catalogSongSource.subscribe },
            ])}
          >
            <LibraryStoreProvider store={createLibraryStore()}>
              <PageToolbarHost>
                <RouterProvider router={router} />
              </PageToolbarHost>
            </LibraryStoreProvider>
          </SongsProvider>
        </PiecesStoreProvider>
      </ProgressStoreProvider>
    </SettingsStoreProvider>,
  )
  return { router, restored, lost, empty: () => holding.empty() }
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

it('names a song’s composer and key in its column, not its original title', async () => {
  await page.viewport(1440, 900)
  await opened('/', [ARCHIVED_SONG])
  await expect.element(page.getByText('By the Light of the Moon')).toBeVisible()
  await expect.element(page.getByRole('cell', { name: 'A. Composer · C major' })).toBeVisible()
})

it('counts the rows it shows, not a song this device does not have', async () => {
  await page.viewport(1440, 900)
  const unknown: ShelfItem = {
    ...ARCHIVED_SONG,
    key: 'song:gone',
    entry: { kind: 'song', id: 'gone', from: { playlist: null, index: 1 }, at: 0 },
  }
  await opened('/', [ARCHIVED_SONG, unknown])
  await expect.element(page.getByText('1 items')).toBeVisible()
})

it('leaves Select when its last row goes', async () => {
  const shelf = await opened('/', ITEMS.slice(0, 1))
  await page.getByRole('button', { name: 'Select' }).click()
  await expect.element(page.getByRole('button', { name: 'Cancel' })).toBeVisible()
  shelf.empty()
  await expect.element(page.getByRole('heading', { name: 'Archive' })).toBeVisible()
})

it('counts the playlists inside an archived one, as the Playlists list does', async () => {
  await page.viewport(1440, 900)
  const hymns = playlist('hymns', 'Hymns')
  const entry = {
    kind: 'playlist',
    playlist: hymns,
    subplaylists: [{ ...playlist('advent', 'Advent'), parent: hymns.id, items: [SONG.id] }],
    index: 0,
    at: 0,
  } as const
  await opened('/', [{ key: 'playlist:hymns', entry, at: 0, actions: [] }])
  await expect.element(page.getByRole('cell', { name: 'Playlist · 1 playlist' })).toBeVisible()
})

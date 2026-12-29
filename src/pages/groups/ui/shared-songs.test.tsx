import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { useState } from 'react'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import {
  catalogSongSource,
  composeSongs,
  createPiecesStore,
  PiecesStoreProvider,
  songMusic,
  SongsProvider,
} from '@/entities/piece'
import { createLibraryStore, LibraryStoreProvider } from '@/entities/library'
import { createProgressStore, ProgressStoreProvider } from '@/entities/progress'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import type { SharedEntry } from '@/features/share'
import { SharedSongs } from './SharedSongs'

await allLocalesReady()

const songs = composeSongs([catalogSongSource])
const [builtIn] = songs.items()
const music = songs.items().flatMap((each) => songMusic(songs, each.id) ?? [])[0]
if (!builtIn || !music) throw new Error('No written-out song')
const own = (title: string) => ({ kind: 'own' as const, song: { title, music } })

function SearchedSongs({ entries }: { entries: readonly SharedEntry[] }) {
  const [query, setQuery] = useState('')
  return (
    <SharedSongs
      label="Corul mixt"
      entries={entries}
      actionsOf={() => []}
      query={query}
      onQuery={setQuery}
    />
  )
}

async function shown(entries: readonly SharedEntry[]) {
  const root = createRootRoute({
    component: () => <SearchedSongs entries={entries} />,
  })
  const router = createRouter({ routeTree: root, history: createMemoryHistory() })
  await render(
    <SettingsStoreProvider store={createSettingsStore()}>
      <PiecesStoreProvider store={createPiecesStore()}>
        <SongsProvider repository={songs}>
          <LibraryStoreProvider store={createLibraryStore()}>
            <ProgressStoreProvider store={createProgressStore()}>
              <RouterProvider router={router} />
            </ProgressStoreProvider>
          </LibraryStoreProvider>
        </SongsProvider>
      </PiecesStoreProvider>
    </SettingsStoreProvider>,
  )
}

it("lists a learner's own songs beside built-in ones at every size", async () => {
  await shown([own('56. Dor de cer'), { kind: 'built-in', id: builtIn.id }])
  await expect.element(page.getByRole('button', { name: /56\. Dor de cer/ })).toBeVisible()
  await expect.element(page.getByText('2 songs')).toBeVisible()
  expect(page.getByRole('searchbox').query()).toBeNull()
})

it('finds a song in a long list, with or without its diacritics', async () => {
  const filler = Array.from({ length: 12 }, (_, i) => own(`${i + 1}. Imn`))
  await shown([...filler, own('44. Cântări de laudă')])
  await page.getByRole('searchbox').fill('cantari')
  await expect.element(page.getByRole('button', { name: /44\. Cântări/ })).toBeVisible()
  expect(page.getByRole('button', { name: /Imn/ }).elements()).toHaveLength(0)
  await page.getByRole('searchbox').fill('xyz')
  await expect.element(page.getByText(/xyz/)).toBeVisible()
})

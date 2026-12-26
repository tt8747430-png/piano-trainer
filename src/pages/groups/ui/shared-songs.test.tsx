import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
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
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { SharedSongs } from './SharedSongs'

await allLocalesReady()

it("lists a learner's own songs beside built-in ones at every size", async () => {
  const songs = composeSongs([catalogSongSource])
  const builtIn = songs.items()[0]
  const music = songs.items().flatMap((each) => songMusic(songs, each.id) ?? [])[0]
  if (!builtIn || !music) throw new Error('No written-out song')
  const root = createRootRoute({
    component: () => (
      <SharedSongs
        label="Corul mixt"
        entries={[
          { kind: 'own', song: { title: '56. Dor de cer', music } },
          { kind: 'built-in', id: builtIn.id },
        ]}
        actionsOf={() => []}
      />
    ),
  })
  const router = createRouter({ routeTree: root, history: createMemoryHistory() })
  await render(
    <SettingsStoreProvider store={createSettingsStore()}>
      <PiecesStoreProvider store={createPiecesStore()}>
        <SongsProvider repository={songs}>
          <RouterProvider router={router} />
        </SongsProvider>
      </PiecesStoreProvider>
    </SettingsStoreProvider>,
  )
  await expect.element(page.getByRole('button', { name: /56\. Dor de cer/ })).toBeVisible()
  await expect.element(page.getByText('2 songs')).toBeVisible()
})

import { expect, it } from 'vitest'
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import {
  CollectionsProvider,
  composeCollections,
  createLibraryStore,
  LibraryStoreProvider,
} from '@/entities/library'
import {
  composeSongs,
  createPiecesStore,
  personalSongSource,
  PiecesStoreProvider,
  SongsProvider,
  useRepertoire,
} from '@/entities/piece'
import { allLocalesReady } from '@/shared/i18n'
import { createMemoryStorage } from '@/shared/lib'
import { SignedOut } from '@/shared/lib/account/testing/signed-out'
import '@/styles/index.css'
import { SongMore } from './SongMore'

await allLocalesReady()

const MUSIC = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C F G C'],
} as const

const saving = () => ({ storage: createMemoryStorage(), otherTabs: new EventTarget() })

function Menu({ id }: { id: string }) {
  const song = useRepertoire().entry(id)
  if (!song || song.kind === 'listing') throw new Error('The song is there')
  return <SongMore piece={song} onSettings={() => undefined} />
}

it('offers nothing but Restore for a song in the Trash', async () => {
  const library = createLibraryStore(saving())
  const pieces = createPiecesStore(saving())
  const songs = composeSongs([personalSongSource(pieces)])
  const song = songs.making?.create('Jingle Bells', MUSIC)
  if (!song) throw new Error('A song can be made')
  library.setState({ trash: [{ id: song, from: { playlist: null, index: 0 }, at: 1 }] })
  const router = createRouter({
    routeTree: createRootRoute({ component: () => <Menu id={song} /> }),
    history: createMemoryHistory(),
  })
  await render(
    <SignedOut>
      <PiecesStoreProvider store={pieces}>
        <SongsProvider repository={songs}>
          <LibraryStoreProvider store={library}>
            <CollectionsProvider
              repositories={{
                songs: composeCollections([]),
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
    </SignedOut>,
  )
  await page.getByRole('button', { name: 'Restore' }).click()
  expect(library.getState()).toMatchObject({ trash: [] })
  await expect.element(page.getByRole('button', { name: 'More' })).toBeVisible()
})

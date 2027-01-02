import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { afterEach, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import {
  CollectionsProvider,
  composeCollections,
  createLibraryStore,
  DEFAULT_PLAYLIST_LOOK,
  LibraryStoreProvider,
  type LibraryState,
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
import { songCollectionSource } from '@/features/manage-items'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { allLocalesReady } from '@/shared/i18n'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { ServicesProvider } from '@/shared/lib/services'
import { elementIn } from '@piano/ui/lib'
import { PageToolbarHost } from '@piano/ui'
import { NoGroups } from '@/shared/lib/groups/testing/no-groups'
import { SignedOut } from '@/shared/lib/account/testing/signed-out'
import '@/styles/index.css'
import { PlaylistPage } from './PlaylistPage'
import { SongsOverview } from './SongsOverview'

vi.mock('./LibraryDialogs', () => ({ LibraryDialogs: () => null }))
vi.mock('./ExploreShelf', () => ({ ExploreShelf: () => null }))

await allLocalesReady()

const TRACK = [
  0, 0x90, 60, 80, 0x83, 0x60, 0x80, 60, 0, 0, 0x90, 64, 80, 0x83, 0x60, 0x80, 64, 0, 0, 0xff, 0x2f,
  0,
]
const MIDI_FILE = new File(
  [
    new Uint8Array([
      ...[0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 0, 0, 1, 1, 0xe0],
      ...[0x4d, 0x54, 0x72, 0x6b, 0, 0, 0, TRACK.length],
      ...TRACK,
    ]),
  ],
  'Turned.mid',
  { type: 'audio/midi' },
)

const was = { width: window.innerWidth, height: window.innerHeight }
afterEach(() => page.viewport(was.width, was.height))

const HELD = {
  id: 'folder-2',
  kind: 'songs',
  name: 'Held',
  parent: null,
  look: DEFAULT_PLAYLIST_LOOK,
  items: ['house'],
} as const

const opened = async (q = '', kept: Partial<LibraryState> = {}, at = '/songs') => {
  const library = createLibraryStore()
  library.setState(kept)
  const pieces = createPiecesStore()
  const songs = composeSongs([catalogSongSource, personalSongSource(pieces)])
  const playlists = composeCollections([songCollectionSource(library, songs)])
  const root = createRootRoute()
  const shell = createRoute({ getParentRoute: () => root, id: 'shell' })
  const overview = createRoute({
    getParentRoute: () => shell,
    path: '/songs',
    validateSearch: ({ q: typed }) => ({ q: typeof typed === 'string' ? typed : q, key: 'any' }),
    component: SongsOverview,
  })
  const playlist = createRoute({
    getParentRoute: () => shell,
    path: '/songs/playlists/$playlistId',
    validateSearch: ({ edit }) => ({ q, key: 'any', edit: edit === true }),
    component: PlaylistPage,
  })
  const router = createRouter({
    routeTree: root.addChildren([shell.addChildren([overview, playlist])]),
    history: createMemoryHistory({ initialEntries: [at] }),
  })
  await render(
    <SignedOut>
      <NoGroups>
        <ServicesProvider
          services={{ audio: createWebAudioOutput(), midi: null, arranger: createWebArranger() }}
        >
          <ProgressStoreProvider store={createProgressStore()}>
            <PiecesStoreProvider store={pieces}>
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
                    <SettingsStoreProvider store={createSettingsStore()}>
                      <PageToolbarHost>
                        <RouterProvider router={router} />
                      </PageToolbarHost>
                    </SettingsStoreProvider>
                  </CollectionsProvider>
                </LibraryStoreProvider>
              </SongsProvider>
            </PiecesStoreProvider>
          </ProgressStoreProvider>
        </ServicesProvider>
      </NoGroups>
    </SignedOut>,
  )
  return library
}

for (const [width, height] of [
  [820, 1180],
  [1180, 820],
] as const)
  it(`keeps a chosen file and its choices when a tablet ${width} wide turns`, async () => {
    await page.viewport(width, height)
    await opened()
    await expect.element(page.getByRole('heading', { name: 'Songs', level: 1 })).toBeVisible()
    const picker = elementIn(document, 'input[type=file]', HTMLInputElement)
    const files = new DataTransfer()
    files.items.add(MIDI_FILE)
    if (picker) picker.files = files.files
    picker?.dispatchEvent(new Event('change', { bubbles: true }))
    const triplets = page.getByRole('radio', { name: '1/8t' })
    await triplets.click()
    await page.viewport(height, width)
    await new Promise((done) => setTimeout(done, 600))
    await expect.element(page.getByText('Turned.mid')).toBeVisible()
    await expect.element(triplets).toHaveAttribute('aria-checked', 'true')
  })

const heldDown = async (name: RegExp) => {
  const row = page.getByRole('link', { name }).first()
  await expect.element(row).toBeVisible()
  row
    .element()
    .dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 1, button: 0 }))
  await expect.element(page.getByRole('heading', { name: '1 selected' })).toBeVisible()
  window.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 1 }))
}

it('acts on a song found on a phone though a playlist holds it, and Cancel ends the choosing', async () => {
  await page.viewport(390, 844)
  await opened('old house', { collections: [HELD] })
  await heldDown(/Old House/)
  await expect
    .element(page.getByRole('button', { name: 'Archive' }))
    .not.toHaveAttribute('aria-disabled', 'true')
  await page.getByRole('button', { name: 'Cancel' }).click()
  await expect.element(page.getByRole('heading', { name: 'Songs', level: 1 })).toBeVisible()
})

it('counts only the favourites that are in the library', async () => {
  await opened('', {
    favourites: ['house', 'amazing', 'song-404'],
    archive: [{ kind: 'song', id: 'amazing', from: { playlist: null, index: 0 }, at: 1 }],
  })
  const favourites = page.getByRole('link', { name: /^Favourites/ })
  await expect.element(favourites.getByText('1 song', { exact: true })).toBeVisible()
})

it('writes only what was changed in Edit playlist, and keeps what another device changed', async () => {
  const library = await opened('', { collections: [HELD] }, '/songs/playlists/folder-2?edit=true')
  await page.getByRole('textbox', { name: 'Name' }).fill('Evening')
  const look = { ...DEFAULT_PLAYLIST_LOOK, paint: 'lilac' } as const
  library.setState({ collections: [{ ...HELD, look }] })
  await page.getByRole('button', { name: 'Done' }).click()
  await expect
    .poll(() => library.getState().collections.find((each) => each.id === HELD.id))
    .toMatchObject({ name: 'Evening', look })
})

it('keeps the name typed in Edit playlist when Back is pressed in place of Done', async () => {
  const library = await opened('', { collections: [HELD] }, '/songs/playlists/folder-2?edit=true')
  await page.getByRole('textbox', { name: 'Name' }).fill('Evening')
  await page.getByRole('button', { name: /^Back to / }).click()
  await expect
    .poll(() => library.getState().collections.find((each) => each.id === HELD.id)?.name)
    .toBe('Evening')
})

it('keeps a found song chosen, and the bar in sight, while the next one is searched for', async () => {
  await page.viewport(390, 844)
  await opened('old house', { collections: [HELD] })
  await heldDown(/Old House/)
  const archive = page.getByRole('button', { name: 'Archive' })
  for (const query of ['amazing', 'zzzz']) {
    await page.getByRole('searchbox').fill(query)
    await expect.element(page.getByRole('checkbox', { name: /Old House/ })).not.toBeInTheDocument()
    await expect.element(page.getByRole('heading', { name: '1 selected' })).toBeVisible()
    await expect.element(archive).toBeVisible()
    await expect.element(archive).not.toHaveAttribute('aria-disabled', 'true')
  }
})

it('lists a found playlist once while found songs are chosen', async () => {
  await page.viewport(390, 844)
  await opened('house', { collections: [{ ...HELD, name: 'House music' }] })
  await heldDown(/Old House/)
  await expect.element(page.getByRole('checkbox', { name: /House music/ })).toBeVisible()
  await expect.element(page.getByRole('link', { name: /House music/ })).not.toBeInTheDocument()
})

import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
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
import { songCollectionSource } from '@/features/manage-items'
import { allLocalesReady } from '@/shared/i18n'
import { NoGroups } from '@/shared/lib/groups/testing/no-groups'
import type { GroupsPort } from '@/shared/api/groups'
import { SignedIn } from '@/shared/lib/account/testing/signed-in'
import { SignedOut } from '@/shared/lib/account/testing/signed-out'
import '@/styles/index.css'
import { PlaylistShelf } from './PlaylistShelf'

const THREE = ['Slow', 'Fast', 'Mixed']

await allLocalesReady()

const opened = async (
  Account = SignedOut,
  answers: Partial<GroupsPort> = {},
  {
    names = THREE,
    look = 'rows',
    width,
  }: { names?: readonly string[]; look?: 'rows' | 'grid'; width?: number } = {},
) => {
  const library = createLibraryStore()
  const pieces = createPiecesStore()
  const songs = composeSongs([catalogSongSource, personalSongSource(pieces)])
  const playlists = composeCollections([songCollectionSource(library, songs)])
  for (const name of names)
    playlists.making?.create({ name, look: { picture: 'music', paint: 'sky' }, parent: null })
  const root = createRootRoute({
    component: () => (
      <div style={{ width }}>
        <PlaylistShelf look={look} />
      </div>
    ),
  })
  const router = createRouter({
    routeTree: root,
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  await render(
    <Account>
      <NoGroups answers={answers}>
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
                  <RouterProvider router={router} />
                </CollectionsProvider>
              </LibraryStoreProvider>
            </SongsProvider>
          </PiecesStoreProvider>
        </ProgressStoreProvider>
      </NoGroups>
    </Account>,
  )
  return () => library.getState().collections.map(({ name }) => name)
}

it('puts the playlists in the learner’s own order with the keys', async () => {
  const order = await opened()
  expect(order()).toEqual(['Slow', 'Fast', 'Mixed'])
  await page.getByRole('button', { name: 'Edit' }).click()
  const handle = page.getByRole('button', { name: 'Move Slow' })
  await expect.element(handle).toBeVisible()
  handle.element().focus()
  await userEvent.keyboard(' ')
  await expect.poll(() => document.body.textContent).toContain('Picked up Slow')
  await userEvent.keyboard('{ArrowDown}')
  await expect.poll(() => document.body.textContent).toContain('Slow is at place 4')
  await userEvent.keyboard(' ')
  await expect.poll(order).toEqual(['Fast', 'Slow', 'Mixed'])
  await page.getByRole('button', { name: 'Done' }).click()
  await expect.element(page.getByRole('link', { name: /Fast/ })).toBeVisible()
})

it('keeps every row where it stands when Edit is pressed', async () => {
  await opened()
  const places = () =>
    ['Favourites', 'Slow', 'Mixed', 'Groups'].map((name) =>
      Math.round(page.getByText(name, { exact: true }).element().getBoundingClientRect().top),
    )
  await expect.element(page.getByText('Mixed', { exact: true })).toBeVisible()
  const before = places()
  await page.getByRole('button', { name: 'Edit' }).click()
  await expect.element(page.getByRole('button', { name: 'Move Mixed' })).toBeVisible()
  expect(places()).toEqual(before)
})

it('shows Groups only once the playlists shared before it are known', async () => {
  type Shared = Awaited<ReturnType<GroupsPort['shared']>>
  let answer: (shared: Shared) => void = () => undefined
  const shared = new Promise<Shared>((resolve) => {
    answer = resolve
  })
  await opened(SignedIn, {
    groups: () => Promise.resolve({ ok: true, value: [] }),
    shared: () => shared,
  })
  await expect.element(page.getByText('Mixed', { exact: true })).toBeVisible()
  await expect.element(page.getByRole('status', { name: 'Loading groups…' })).toBeVisible()
  expect(page.getByText('Groups', { exact: true }).elements()).toHaveLength(0)
  answer({
    ok: true,
    value: [
      {
        id: 'hymns',
        playlistKey: 'hymns',
        picture: 'music',
        groupId: 'choir',
        name: 'Hymns',
        paint: 'sky',
        songs: [],
        canEdit: false,
        mine: false,
        ownerName: 'Clara',
        updatedAt: '2026-12-01T00:00:00Z',
      },
    ],
  })
  await expect.element(page.getByText('Groups', { exact: true })).toBeVisible()
  await expect.element(page.getByText('Hymns', { exact: true })).toBeVisible()
})

it.each([
  [780, 3],
  [1070, 4],
])('fills two rows of tiles, then offers all of them, at %i px', async (width, columns) => {
  const names = Array.from({ length: 14 }, (_, i) => `List ${i + 1}`)
  await opened(SignedOut, {}, { names, look: 'grid', width })
  await expect.element(page.getByRole('button', { name: /Show all/ })).toBeInTheDocument()
  const tops = page
    .getByRole('listitem')
    .elements()
    .map((each) => Math.round(each.getBoundingClientRect().top))
  const rows = [...new Set(tops)].map((top) => tops.filter((each) => each === top).length)
  expect(rows).toEqual([columns, columns])
})

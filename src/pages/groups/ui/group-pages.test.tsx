import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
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
  PiecesStoreProvider,
  SongsProvider,
} from '@/entities/piece'
import { createProgressStore, ProgressStoreProvider } from '@/entities/progress'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import type { GroupsPort, LearnerGroup, SharedPlaylist } from '@/shared/api/groups'
import { allLocalesReady } from '@/shared/i18n'
import { UpProvider } from '@/shared/lib'
import { SignedIn } from '@/shared/lib/account/testing/signed-in'
import { NoGroups } from '@/shared/lib/groups/testing/no-groups'
import { forgetVisits } from '@/shared/lib/visit-memory'
import { AskHost, PageToolbarHost, Toaster } from '@piano/ui'
import '@/styles/index.css'
import { GroupPage } from './GroupPage'
import { JoinGroupPage } from './JoinGroupPage'
import { SharedPlaylistPage } from './SharedPlaylistPage'

await allLocalesReady()

const CHOIR: LearnerGroup = {
  id: 'choir',
  name: 'Choir',
  picture: 'music',
  paint: 'sky',
  mine: true,
  inviteCode: 'abcd',
  inviteOpen: true,
  members: 1,
}
const EVENING: SharedPlaylist = {
  id: 'evening',
  groupId: 'choir',
  playlistKey: 'evening',
  name: 'Evening',
  picture: 'music',
  paint: 'sky',
  songs: [],
  canEdit: false,
  mine: true,
  ownerName: 'Clara',
  updatedAt: '2026-12-01',
}
const ok = <T,>(value: T) => Promise.resolve({ ok: true, value } as const)

beforeEach(() => forgetVisits())
afterEach(() => vi.restoreAllMocks())

async function opened(at: string, answers: Partial<GroupsPort>) {
  const root = createRootRoute({
    component: () => (
      <UpProvider findUp={() => ({ to: '/songs/groups' })}>
        <PageToolbarHost>
          <Outlet />
          <AskHost />
          <Toaster />
        </PageToolbarHost>
      </UpProvider>
    ),
  })
  const shell = createRoute({ getParentRoute: () => root, id: 'shell' })
  const router = createRouter({
    history: createMemoryHistory({ initialEntries: [at] }),
    routeTree: root.addChildren([
      shell.addChildren([
        createRoute({
          getParentRoute: () => shell,
          path: '/songs/groups',
          component: () => <p>Your groups</p>,
        }),
        createRoute({
          getParentRoute: () => shell,
          path: '/songs/groups/$groupId',
          component: GroupPage,
        }),
        createRoute({
          getParentRoute: () => shell,
          path: '/songs/groups/join',
          validateSearch: () => ({ code: 'abcd' }),
          component: JoinGroupPage,
        }),
        createRoute({
          getParentRoute: () => shell,
          path: '/songs/shared-playlists/$sharedId',
          validateSearch: () => ({ q: '' }),
          component: SharedPlaylistPage,
        }),
      ]),
    ]),
  })
  await render(
    <SettingsStoreProvider store={createSettingsStore()}>
      <ProgressStoreProvider store={createProgressStore()}>
        <PiecesStoreProvider store={createPiecesStore()}>
          <SongsProvider repository={composeSongs([catalogSongSource])}>
            <LibraryStoreProvider store={createLibraryStore()}>
              <CollectionsProvider
                repositories={{
                  songs: composeCollections([]),
                  exercises: composeCollections([]),
                  accompaniment: composeCollections([]),
                  progressions: composeCollections([]),
                  voicings: composeCollections([]),
                }}
              >
                <SignedIn>
                  <NoGroups answers={answers}>
                    <RouterProvider router={router} />
                  </NoGroups>
                </SignedIn>
              </CollectionsProvider>
            </LibraryStoreProvider>
          </SongsProvider>
        </PiecesStoreProvider>
      </ProgressStoreProvider>
    </SettingsStoreProvider>,
  )
  return router
}

it('keeps the typed name and the group on screen when the new name is not saved', async () => {
  let online = true
  const offline = () => Promise.resolve({ ok: false, reason: 'offline' } as const)
  await opened('/songs/groups/choir', {
    groups: () => (online ? ok([CHOIR]) : offline()),
    shared: () => (online ? ok([EVENING]) : offline()),
    members: () => (online ? ok([]) : offline()),
  })
  await page.getByRole('button', { name: 'Edit' }).click()
  await page.getByRole('textbox').fill('Chamber choir')
  online = false
  await page.getByRole('button', { name: 'Done' }).click()
  await expect
    .element(page.getByText('You’re offline. Groups will be available once you reconnect.'))
    .toBeVisible()
  await expect.element(page.getByRole('textbox')).toHaveValue('Chamber choir')
  await expect.element(page.getByText('Evening')).toBeVisible()
})

it('goes back to all groups after sharing was stopped from a group', async () => {
  const router = await opened('/songs/groups', {
    groups: () => ok([CHOIR]),
    shared: () => ok([EVENING]),
    members: () => ok([]),
    unshare: () => ok(undefined),
  })
  await expect.element(page.getByText('Your groups')).toBeVisible()
  await router.navigate({ to: '/songs/groups/$groupId', params: { groupId: 'choir' } })
  await page.getByRole('link', { name: /Evening/ }).click()
  await page.getByRole('button', { name: 'Stop sharing' }).click()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Stop sharing' }).click()
  await expect.poll(() => router.state.location.pathname).toBe('/songs/groups/choir')
  router.history.back()
  await expect.poll(() => router.state.location.pathname).toBe('/songs/groups')
})

it('counts only the songs this app has in a shared playlist', async () => {
  const songs = [
    { kind: 'built-in', id: 'house' },
    { kind: 'built-in', id: 'gone' },
  ]
  await opened('/songs/groups/choir', {
    groups: () => ok([CHOIR]),
    shared: () => ok([{ ...EVENING, songs }]),
    members: () => ok([]),
  })
  await expect.element(page.getByRole('link', { name: /Evening\s*1\D/ })).toBeVisible()
})

it('stays where the learner went while joining a group was on its way', async () => {
  let arrive = () => {}
  const arrived = new Promise<void>((resolve) => {
    arrive = resolve
  })
  const router = await opened('/songs/groups/join', {
    invite: () => ok({ id: 'choir', name: 'Choir', members: 1 }),
    join: async () => {
      await arrived
      return ok('choir')
    },
    groups: () => ok([CHOIR]),
    shared: () => ok([]),
    members: () => ok([]),
  })
  await page.getByRole('button', { name: 'Join group' }).click()
  await router.navigate({ to: '/songs/groups' })
  await expect.element(page.getByText('Your groups')).toBeVisible()
  arrive()
  await new Promise((resolve) => setTimeout(resolve, 200))
  expect(router.state.location.pathname).toBe('/songs/groups')
})

it('says an invite link was turned off when that happened before Join was pressed', async () => {
  await opened('/songs/groups/join', {
    invite: () => ok({ id: 'choir', name: 'Choir', members: 1 }),
    join: () => Promise.resolve({ ok: false, reason: 'failed', code: 'P0002' }),
  })
  await page.getByRole('button', { name: 'Join group' }).click()
  await expect.element(page.getByText('This invite link doesn’t work')).toBeVisible()
})

it('looks for a group just joined before it says the group is gone', async () => {
  const lists = [() => ok([]), () => new Promise<never>(() => undefined)]
  const router = await opened('/songs/groups/gone', {
    groups: () => lists.shift()?.() ?? ok([CHOIR]),
    shared: () => ok([]),
    members: () => ok([]),
  })
  const gone = page.getByText(/This group no longer exists/)
  await expect.element(gone).toBeVisible()
  await router.navigate({ to: '/songs/groups' })
  await router.navigate({ to: '/songs/groups/$groupId', params: { groupId: 'choir' } })
  await expect.element(page.getByText('Invite link')).toBeVisible()
  await expect.element(gone).not.toBeInTheDocument()
})

it('turns Join by link at once, and back when it could not be saved', async () => {
  let answer: () => void = () => undefined
  await opened('/songs/groups/choir', {
    groups: () => ok([CHOIR]),
    shared: () => ok([]),
    members: () => ok([]),
    setInviteOpen: () =>
      new Promise((resolve) => {
        answer = () => resolve({ ok: false, reason: 'failed' })
      }),
  })
  const join = page.getByRole('switch', { name: 'Join by link' })
  await join.click()
  await expect.element(join).not.toBeChecked()
  answer()
  await expect.element(join).toBeChecked()
})

it('says the learner is offline when sharing could not be stopped for that', async () => {
  await opened('/songs/shared-playlists/evening', {
    groups: () => ok([CHOIR]),
    shared: () => ok([EVENING]),
  })
  await page.getByRole('button', { name: 'Stop sharing' }).click()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Stop sharing' }).click()
  await expect
    .element(page.getByText('You’re offline. Groups will be available once you reconnect.'))
    .toBeVisible()
})

it('says the invite link could not be shared, not that groups are out of reach', async () => {
  vi.spyOn(navigator, 'share').mockRejectedValue(new Error('No way to share'))
  vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('Not allowed'))
  await opened('/songs/groups/choir', {
    groups: () => ok([CHOIR]),
    shared: () => ok([]),
    members: () => ok([]),
  })
  await page.getByRole('button', { name: /Share invite link/ }).click()
  await expect.element(page.getByText('The link couldn’t be shared.')).toBeVisible()
})

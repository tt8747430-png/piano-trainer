import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { afterEach, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import {
  catalogSongSource,
  composeSongs,
  createPiecesStore,
  PiecesStoreProvider,
  SongsProvider,
} from '@/entities/piece'
import { createProgressStore, ProgressStoreProvider } from '@/entities/progress'
import type { AuthGateway } from '@/shared/api/auth'
import { allLocalesReady } from '@/shared/i18n'
import { createMemoryStorage } from '@/shared/lib'
import { keepIdentity } from '@/shared/lib/account/last-identity'
import { signedOut } from '@/shared/lib/account/testing/ports'
import { SignedOut } from '@/shared/lib/account/testing/signed-out'
import { HistoryPage } from './HistoryPage'

await allLocalesReady()

afterEach(() => localStorage.clear())

const stillAsking: AuthGateway = { ...signedOut, current: () => new Promise(() => undefined) }

const shown = async (auth: AuthGateway) => {
  const router = createRouter({
    routeTree: createRootRoute({ component: HistoryPage }),
    history: createMemoryHistory(),
  })
  const store = createProgressStore({
    storage: createMemoryStorage(),
    otherTabs: new EventTarget(),
  })
  await render(
    <SignedOut auth={auth}>
      <ProgressStoreProvider store={store}>
        <PiecesStoreProvider store={createPiecesStore()}>
          <SongsProvider repository={composeSongs([catalogSongSource])}>
            <RouterProvider router={router} />
          </SongsProvider>
        </PiecesStoreProvider>
      </ProgressStoreProvider>
    </SignedOut>,
  )
  await expect.element(page.getByRole('heading', { name: 'Practice history' })).toBeVisible()
}

it('asks nobody to sign in before the account is known', async () => {
  keepIdentity('learner', { name: 'Clara', avatar: null })
  await shown(stillAsking)
  expect(page.getByText(/Sign in to keep/).query()).toBeNull()
})

it('asks a guest to sign in', async () => {
  await shown(signedOut)
  await expect.element(page.getByText(/Sign in to keep/)).toBeVisible()
})

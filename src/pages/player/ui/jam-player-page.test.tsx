import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createProgressStore, ProgressStoreProvider } from '@/entities/progress'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { allLocalesReady } from '@/shared/i18n'
import { ServicesProvider } from '@/shared/lib/services'
import { PageToolbarHost } from '@piano/ui'
import { ShortcutsProvider } from '@piano/ui/lib'
import '@/styles/index.css'
import { JamPlayerPage } from './JamPlayerPage'

await allLocalesReady()

it('starts and stops the Jam with Space', async () => {
  const root = createRootRoute()
  const shell = createRoute({ getParentRoute: () => root, id: 'shell' })
  const jam = createRoute({
    getParentRoute: () => shell,
    path: '/play/jam',
    component: JamPlayerPage,
    validateSearch: () => ({ key: 'C', chords: 'triads', length: 8, tempo: 120 }),
  })
  const router = createRouter({
    routeTree: root.addChildren([shell.addChildren([jam])]),
    history: createMemoryHistory({ initialEntries: ['/play/jam'] }),
  })
  await render(
    <ServicesProvider
      services={{ audio: createWebAudioOutput(), midi: null, arranger: createWebArranger() }}
    >
      <SettingsStoreProvider store={createSettingsStore()}>
        <ProgressStoreProvider store={createProgressStore()}>
          <ShortcutsProvider>
            <PageToolbarHost>
              <RouterProvider router={router} />
            </PageToolbarHost>
          </ShortcutsProvider>
        </ProgressStoreProvider>
      </SettingsStoreProvider>
    </ServicesProvider>,
  )
  await expect.element(page.getByRole('dialog')).toBeVisible()
  await userEvent.keyboard('{Escape}')
  await expect.element(page.getByRole('dialog')).not.toBeInTheDocument()
  await userEvent.keyboard(' ')
  await expect.element(page.getByRole('button', { name: 'Stop', exact: true })).toBeVisible()
  await userEvent.keyboard(' ')
  await expect.element(page.getByRole('button', { name: 'Play', exact: true })).toBeVisible()
})

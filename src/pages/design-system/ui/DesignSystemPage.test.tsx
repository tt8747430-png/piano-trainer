import '@/styles/index.css'
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { ShortcutsProvider } from '@piano/ui/lib'
import { TooltipProvider } from '@piano/ui/primitives/tooltip'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { allLocalesReady } from '@/shared/i18n'
import { ServicesProvider } from '@/shared/lib/services'
import { COMPONENTS } from '../model/pages'
import { DesignSystemPage } from './DesignSystemPage'

async function open(path: string) {
  await allLocalesReady()
  const root = createRootRoute()
  const component = () => (
    <main className="flex h-dvh flex-col overflow-hidden">
      <DesignSystemPage />
    </main>
  )
  const getParentRoute = () => root
  const router = createRouter({
    routeTree: root.addChildren([
      createRoute({ getParentRoute, path: '/docs/design-system', component }),
      createRoute({ getParentRoute, path: '/docs/design-system/$page', component }),
    ]),
    history: createMemoryHistory({ initialEntries: [`/docs/design-system${path}`] }),
  })
  await render(
    <ServicesProvider
      services={{ audio: createWebAudioOutput(), midi: null, arranger: createWebArranger() }}
    >
      <TooltipProvider>
        <ShortcutsProvider mac>
          <SettingsStoreProvider store={createSettingsStore()}>
            <RouterProvider router={router} />
          </SettingsStoreProvider>
        </ShortcutsProvider>
      </TooltipProvider>
    </ServicesProvider>,
  )
  return router
}

it('draws an example and an import line on the page of every component', async () => {
  const router = await open('')
  const empty: string[] = []
  for (const name of COMPONENTS) {
    await router.navigate({ href: `/docs/design-system/${name}` })
    await expect.element(page.getByRole('heading', { level: 1, name, exact: true })).toBeVisible()
    if (!document.querySelector('#examples figure') || !document.querySelector('#import'))
      empty.push(name)
  }
  expect(empty).toEqual([])
}, 30_000)

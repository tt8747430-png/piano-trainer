import '@/styles/index.css'
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { afterEach, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { allLocalesReady, i18n } from '@/shared/i18n'
import { UpProvider } from '@/shared/lib'
import { GeneralPage } from './GeneralPage'

await allLocalesReady()

afterEach(() => i18n.changeLanguage('en'))

it.each([
  ['en', 'C4'],
  ['ru', 'До4'],
])('names Middle C as the keys do, in %s', async (locale, name) => {
  await i18n.changeLanguage(locale)
  const root = createRootRoute({
    component: () => (
      <UpProvider findUp={() => ({ to: '/' })}>
        <GeneralPage />
      </UpProvider>
    ),
  })
  const router = createRouter({
    routeTree: root,
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  await render(
    <SettingsStoreProvider store={createSettingsStore()}>
      <RouterProvider router={router} />
    </SettingsStoreProvider>,
  )
  await expect.element(page.getByRole('radio', { name })).toBeChecked()
})

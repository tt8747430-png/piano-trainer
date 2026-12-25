import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import { SignedOut } from '@/shared/lib/account/testing/signed-out'
import '@/styles/index.css'
import { SettingsDialog } from './SettingsDialog'

await allLocalesReady()

it('opens with the focus on the window, not on Close', async () => {
  await page.viewport(1440, 900)
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => (
        <SettingsDialog path="/settings/general" onClose={() => undefined}>
          <p>General page</p>
        </SettingsDialog>
      ),
    }),
    history: createMemoryHistory({ initialEntries: ['/settings/general'] }),
  })
  await render(
    <SignedOut>
      <RouterProvider router={router} />
    </SignedOut>,
  )
  await expect.element(page.getByText('General page')).toBeVisible()
  await expect.element(page.getByRole('dialog')).toHaveFocus()
})

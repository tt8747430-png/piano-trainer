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

async function openAt(path: string) {
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => (
        <SettingsDialog path={path} onClose={() => undefined}>
          <p>The page itself</p>
        </SettingsDialog>
      ),
    }),
    history: createMemoryHistory({ initialEntries: [path] }),
  })
  await render(
    <SignedOut>
      <RouterProvider router={router} />
    </SignedOut>,
  )
  await expect.element(page.getByText('The page itself')).toBeVisible()
}

it('opens with the focus on the window, not on Close', async () => {
  await page.viewport(1440, 900)
  await openAt('/settings/general')
  await expect.element(page.getByRole('dialog')).toHaveFocus()
})

it('shows the open page in the list even when the list is longer than the window', async () => {
  await page.viewport(1300, 560)
  await openAt('/settings/about')
  await expect.element(page.getByRole('link', { name: 'About' })).toBeInViewport({ ratio: 1 })
})

it.each([
  ['/settings/account', 'Account'],
  ['/settings/about', 'About'],
])('marks the open page %s among the settings found', async (path, name) => {
  await page.viewport(1440, 900)
  await openAt(path)
  await page.getByRole('searchbox').fill(name)
  await expect.element(page.getByRole('link', { name, exact: true })).toHaveAttribute('data-active')
})

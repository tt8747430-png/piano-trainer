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
import type { AuthGateway } from '@/shared/api/auth'
import { localeReady } from '@/shared/i18n'
import { UpProvider } from '@/shared/lib'
import { AccountProvider } from '@/shared/lib/account'
import { signedOut, unsynced } from '@/shared/lib/account/testing/ports'
import { AuthCallbackPage } from './AuthCallbackPage'

await localeReady

const singer = { id: 'singer', email: 'new@example.com', name: 'Ana', role: 'learner' } as const

async function opened(at: string, completeRedirect: AuthGateway['completeRedirect']) {
  await page.viewport(402, 874)
  const root = createRootRoute()
  const full = createRoute({
    getParentRoute: () => root,
    id: 'full-screen',
  })
  const router = createRouter({
    history: createMemoryHistory({ initialEntries: [at] }),
    routeTree: root.addChildren([
      createRoute({ getParentRoute: () => root, path: '/settings/account/email' }),
      full.addChildren([
        createRoute({
          getParentRoute: () => full,
          path: '/auth/callback',
          component: () => (
            <AccountProvider auth={{ ...signedOut, completeRedirect }} sync={unsynced}>
              <UpProvider findUp={() => ({ to: '/' })}>
                <AuthCallbackPage />
              </UpProvider>
            </AccountProvider>
          ),
        }),
      ]),
    ]),
  })
  await render(<RouterProvider router={router} />)
  return router
}

const completes: AuthGateway['completeRedirect'] = () =>
  Promise.resolve({ ok: true, value: singer })
const refuses: AuthGateway['completeRedirect'] = () =>
  Promise.resolve({ ok: false, reason: 'refused' })

it('opens the email’s settings once the new address is confirmed', async () => {
  const router = await opened('/auth/callback?next=email&code=abc', completes)
  await expect.poll(() => router.state.location.href).toBe('/settings/account/email')
})

it('says the address is confirmed where the change was not asked for', async () => {
  await opened('/auth/callback?next=email&code=abc', refuses)
  await expect.element(page.getByText(/Your new email is confirmed/)).toBeVisible()
  await expect.element(page.getByRole('link', { name: 'Sign in', exact: true })).toBeVisible()
})

it('asks for the other letter after the first of two confirmations', async () => {
  await opened('/auth/callback?next=email', completes)
  await expect.element(page.getByText(/Now open the link/)).toBeVisible()
})

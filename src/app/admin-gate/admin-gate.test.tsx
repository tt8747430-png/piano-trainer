import {
  createMemoryHistory,
  createRootRouteWithContext,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router'
import { afterEach, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import type { Account, AuthGateway } from '@/shared/api/auth'
import { AccountProvider } from '@/shared/lib/account'
import { signedOut, unsynced } from '@/shared/lib/account/testing/signed-out-ports'
import { NotFoundPage } from '@/pages/not-found'
import '@/styles/index.css'
import { adminsOnly, forAdmins } from './admin-gate'

const { innerWidth, innerHeight } = window
afterEach(() => page.viewport(innerWidth, innerHeight))

const signedInAs = (role: Account['role']): AuthGateway => ({
  ...signedOut,
  current: () => Promise.resolve({ id: 'a', email: 'a@example.com', name: 'A', role }),
})

async function open(auth: AuthGateway) {
  const load = vi.fn(() => Promise.resolve(() => <h1>Accounts</h1>))
  const root = createRootRouteWithContext<{ signedIn: AuthGateway['current'] }>()({
    component: Outlet,
    notFoundComponent: () => <NotFoundPage way="learn" />,
  })
  const admin = createRoute({
    getParentRoute: () => root,
    path: '/admin',
    beforeLoad: adminsOnly,
    component: forAdmins(load),
  })
  const home = createRoute({ getParentRoute: () => root, path: '/' })
  const router = createRouter({
    routeTree: root.addChildren([admin, home]),
    history: createMemoryHistory({ initialEntries: ['/admin'] }),
    context: { signedIn: auth.current },
  })
  await render(
    <AccountProvider auth={auth} sync={unsynced}>
      <RouterProvider router={router} />
    </AccountProvider>,
  )
  return load
}

it.each([
  ['someone signed out', signedOut],
  ['a learner', signedInAs('learner')],
  ['an editor', signedInAs('editor')],
])('answers %s with page not found and never loads the admin code', async (_, auth) => {
  await page.viewport(390, 844)
  const load = await open(auth)
  await expect.element(page.getByRole('link', { name: 'Go to Learn' })).toBeVisible()
  expect(load).not.toHaveBeenCalled()
})

it('opens for an admin', async () => {
  await page.viewport(390, 844)
  await open(signedInAs('admin'))
  await expect.element(page.getByRole('heading', { name: 'Accounts' })).toBeVisible()
})

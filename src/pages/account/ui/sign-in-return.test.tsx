import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Link,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router'
import { beforeEach, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { localeReady } from '@/shared/i18n'
import type { AuthGateway } from '@/shared/api/auth'
import { UpProvider } from '@/shared/lib'
import { AccountProvider } from '@/shared/lib/account'
import { signedOut, unsynced } from '@/shared/lib/account/testing/signed-out-ports'
import { AuthCallbackPage } from './AuthCallbackPage'
import { SocialButtons } from './SocialButtons'

await localeReady

const singer = { id: 'singer', email: '', name: 'Ana', role: 'learner' } as const
const google: AuthGateway = {
  ...signedOut,
  signInWith: () => Promise.resolve({ ok: true, value: undefined }),
  completeRedirect: () => Promise.resolve({ ok: true, value: singer }),
}

async function opened(at: string) {
  const root = createRootRoute({
    component: () => (
      <AccountProvider auth={google} sync={unsynced}>
        <UpProvider findUp={() => ({ to: '/' })}>
          <Outlet />
        </UpProvider>
      </AccountProvider>
    ),
  })
  const full = createRoute({ getParentRoute: () => root, id: 'full-screen' })
  const router = createRouter({
    history: createMemoryHistory({ initialEntries: [at] }),
    routeTree: root.addChildren([
      createRoute({
        getParentRoute: () => root,
        path: '/songs/groups/join',
        component: () => <Link to="/account/sign-in">Sign in</Link>,
      }),
      createRoute({ getParentRoute: () => root, path: '/profile' }),
      full.addChildren([
        createRoute({
          getParentRoute: () => full,
          path: '/account/sign-in',
          component: () => <SocialButtons online onProblem={() => undefined} />,
        }),
        createRoute({
          getParentRoute: () => full,
          path: '/auth/callback',
          component: AuthCallbackPage,
        }),
      ]),
    ]),
  })
  await render(<RouterProvider router={router} />)
  return router
}

beforeEach(async () => {
  sessionStorage.clear()
  await page.viewport(402, 874)
})

it('returns to the invite after signing in with Google', async () => {
  await opened('/songs/groups/join?code=abc')
  await page.getByRole('link', { name: 'Sign in' }).click()
  await page.getByRole('button', { name: /Google/ }).click()
  const back = await opened('/auth/callback?code=xyz')
  await expect.poll(() => back.state.location.href).toBe('/songs/groups/join?code=abc')
})

it('opens Profile when there is no page to return to', async () => {
  const back = await opened('/auth/callback?code=xyz')
  await expect.poll(() => back.state.location.href).toBe('/profile')
})

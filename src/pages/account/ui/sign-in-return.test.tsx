import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Link,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router'
import { beforeEach, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { localeReady } from '@/shared/i18n'
import type { AuthGateway } from '@/shared/api/auth'
import { UpProvider } from '@/shared/lib'
import { AccountProvider } from '@/shared/lib/account'
import { signedOut, unsynced } from '@/shared/lib/account/testing/ports'
import { AuthCallbackPage } from './AuthCallbackPage'
import { SignUpPage } from './SignUpPage'
import { SocialButtons } from './SocialButtons'

await localeReady

const singer = { id: 'singer', email: '', name: 'Ana', role: 'learner' } as const
const google: AuthGateway = {
  ...signedOut,
  signInWith: () => Promise.resolve({ ok: true, value: undefined }),
  completeRedirect: () => Promise.resolve({ ok: true, value: singer }),
}

async function opened(at: string, auth = google) {
  const root = createRootRoute({
    component: () => (
      <AccountProvider auth={auth} sync={unsynced}>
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
        component: () => (
          <>
            <Link to="/account/sign-in">Sign in</Link>
            <Link to="/account/create">Create account</Link>
          </>
        ),
      }),
      createRoute({
        getParentRoute: () => root,
        path: '/legal/terms',
        component: () => <p>The terms</p>,
      }),
      createRoute({ getParentRoute: () => root, path: '/profile' }),
      createRoute({ getParentRoute: () => root, path: '/account/forgot' }),
      full.addChildren([
        createRoute({
          getParentRoute: () => full,
          path: '/account/sign-in',
          component: () => <SocialButtons online onProblem={() => undefined} />,
        }),
        createRoute({
          getParentRoute: () => full,
          path: '/account/create',
          component: SignUpPage,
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
  localStorage.removeItem('pt-sign-in-return')
  await page.viewport(402, 874)
})

it('returns to the invite after signing in with Google', async () => {
  await opened('/songs/groups/join?code=abc')
  await page.getByRole('link', { name: 'Sign in' }).click()
  await page.getByRole('button', { name: /Google/ }).click()
  const back = await opened('/auth/callback?code=xyz')
  await expect.poll(() => back.state.location.href).toBe('/songs/groups/join?code=abc')
})

it('returns to the invite from the letter that confirms a new account', async () => {
  await opened('/songs/groups/join?code=abc', {
    ...google,
    signUp: () => Promise.resolve({ ok: true, value: { account: singer, confirm: true } }),
  })
  await page.getByRole('link', { name: 'Create account' }).click()
  await page.getByLabelText('Your name').fill('Ana')
  await page.getByRole('textbox', { name: 'Email' }).fill('ana@example.com')
  await page.getByLabelText('Password', { exact: true }).fill('made-up-for-this-test')
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect.element(page.getByText('ana@example.com', { exact: false })).toBeVisible()
  sessionStorage.clear()
  const back = await opened('/auth/callback?code=xyz')
  await expect.poll(() => back.state.location.href).toBe('/songs/groups/join?code=abc')
})

it('keeps the name and the email, never the password, while the terms are read', async () => {
  const router = await opened('/account/create')
  await page.getByLabelText('Your name').fill('Ana')
  await page.getByRole('textbox', { name: 'Email' }).fill('ana@example.com')
  await page.getByLabelText('Password', { exact: true }).fill('made-up-for-this-test')
  await page.getByRole('link', { name: /Terms/ }).click()
  await expect.element(page.getByText('The terms')).toBeVisible()
  router.history.back()
  await expect.element(page.getByLabelText('Your name')).toHaveValue('Ana')
  await expect.element(page.getByRole('textbox', { name: 'Email' })).toHaveValue('ana@example.com')
  await expect.element(page.getByLabelText('Password', { exact: true })).toHaveValue('')
})

it('offers Google again when Back returns from it', async () => {
  await opened('/account/sign-in')
  const button = page.getByRole('button', { name: /Google/ })
  await button.click()
  await expect.element(button).toHaveAttribute('aria-busy', 'true')
  window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }))
  await expect.element(button).not.toHaveAttribute('aria-busy', 'true')
})

it('opens Profile when there is no page to return to', async () => {
  const back = await opened('/auth/callback?code=xyz')
  await expect.poll(() => back.state.location.href).toBe('/profile')
})

it.each([
  ['a sign-in link', '/auth/callback?code=old', 'Sign in again'],
  ['a password link', '/auth/callback?code=old&next=reset', 'Get a link'],
])('offers the way to a new link after %s that has expired', async (_, at, way) => {
  const completeRedirect = () =>
    Promise.resolve({ ok: false, reason: 'refused', message: '' } as const)
  await opened(at, { ...google, completeRedirect })
  await expect.element(page.getByText('may have expired', { exact: false })).toBeVisible()
  await expect.element(page.getByRole('link', { name: way })).toBeVisible()
})

it('keeps the link for when the connection is back', async () => {
  const online = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
  const completeRedirect = vi.fn(google.completeRedirect)
  const back = await opened('/auth/callback?code=xyz', { ...google, completeRedirect })
  await expect.element(page.getByText('You’re offline.', { exact: false })).toBeVisible()
  expect(completeRedirect).not.toHaveBeenCalled()
  online.mockReturnValue(true)
  window.dispatchEvent(new Event('online'))
  await expect.poll(() => back.state.location.href).toBe('/profile')
  online.mockRestore()
})

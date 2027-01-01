import '@/styles/index.css'
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import { UpProvider } from '@/shared/lib'
import { AccountProvider } from '@/shared/lib/account'
import { signedOut, unsynced } from '@/shared/lib/account/testing/ports'
import { SignedIn } from '@/shared/lib/account/testing/signed-in'
import { SignedOut } from '@/shared/lib/account/testing/signed-out'
import { NewPasswordPage } from './NewPasswordPage'

await allLocalesReady()

const was = { width: window.innerWidth, height: window.innerHeight }
beforeEach(() => page.viewport(402, 874))
afterEach(() => page.viewport(was.width, was.height))

async function open(Account: (props: { children: ReactNode }) => ReactNode) {
  const root = createRootRoute({
    component: () => (
      <UpProvider findUp={() => ({ to: '/' })}>
        <NewPasswordPage />
      </UpProvider>
    ),
  })
  const router = createRouter({
    routeTree: root,
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  await render(
    <Account>
      <RouterProvider router={router} />
    </Account>,
  )
}

it('asks for a reset link when the page was opened without one', async () => {
  await open(SignedOut)
  await expect.element(page.getByRole('link', { name: 'Get a link' })).toBeVisible()
  expect(page.getByLabelText('Password').elements()).toHaveLength(0)
})

it('takes the new password once the link has signed the learner in', async () => {
  await open(SignedIn)
  await expect.element(page.getByLabelText('Password')).toBeVisible()
  expect(page.getByRole('link', { name: 'Get a link' }).elements()).toHaveLength(0)
})

it('leads on once the new password is saved', async () => {
  const auth = {
    ...signedOut,
    current: () =>
      Promise.resolve({
        id: 'learner',
        email: 'a@example.com',
        name: 'A',
        role: 'learner',
      } as const),
    updatePassword: () => Promise.resolve({ ok: true, value: undefined } as const),
  }
  await open(({ children }) => (
    <AccountProvider auth={auth} sync={unsynced}>
      {children}
    </AccountProvider>
  ))
  await page.getByLabelText('Password').fill('a-long-enough-one')
  await page.getByRole('button', { name: 'Save password' }).click()
  await expect.element(page.getByRole('button', { name: 'Done' })).toBeVisible()
})

import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import type { ComponentType } from 'react'
import { expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import type { AuthGateway } from '@/shared/api/auth'
import { localeReady } from '@/shared/i18n'
import { UpProvider } from '@/shared/lib'
import { AccountProvider } from '@/shared/lib/account'
import { signedOut, unsynced } from '@/shared/lib/account/testing/ports'
import { ForgotPasswordPage } from './ForgotPasswordPage'
import { SignInPage } from './SignInPage'
import { SignUpPage } from './SignUpPage'

await localeReady

const singer = { id: 'singer', email: '', name: 'Ana', role: 'learner' } as const
const sent = () => Promise.resolve({ ok: true, value: undefined } as const)

async function opened(Page: ComponentType, answers: Partial<AuthGateway>) {
  await page.viewport(402, 874)
  const root = createRootRoute({
    component: () => (
      <AccountProvider auth={{ ...signedOut, ...answers }} sync={unsynced}>
        <UpProvider findUp={() => ({ to: '/' })}>
          <main>
            <Page />
          </main>
        </UpProvider>
      </AccountProvider>
    ),
  })
  const router = createRouter({
    history: createMemoryHistory({ initialEntries: ['/'] }),
    routeTree: root,
  })
  await render(<RouterProvider router={router} />)
}

const button = (name: string) => page.getByRole('button', { name, exact: true })
const field = (name: string) => page.getByRole('textbox', { name, exact: true })

it('sends the confirmation letter again, and lets a mistyped address be put right', async () => {
  const resendConfirmation = vi.fn<AuthGateway['resendConfirmation']>(sent)
  await opened(SignUpPage, {
    signUp: () => Promise.resolve({ ok: true, value: { account: singer, confirm: true } }),
    resendConfirmation,
  })
  await field('Your name').fill('Ana')
  await field('Email').fill('ana@exmple.test')
  await page.getByLabelText('Password', { exact: true }).fill('a long phrase')
  await button('Create account').click()
  await expect.element(page.getByRole('heading', { name: 'Check your email' })).toHaveFocus()
  await button('Send again').click()
  expect(resendConfirmation).toHaveBeenCalledWith('ana@exmple.test')
  await button('Use another address').click()
  await expect.element(field('Email')).toHaveValue('ana@exmple.test')
  await expect.element(field('Email')).toHaveFocus()
})

it('sends the letter for a new password again', async () => {
  const requestPasswordReset = vi.fn<AuthGateway['requestPasswordReset']>(sent)
  await opened(ForgotPasswordPage, { requestPasswordReset })
  await field('Email').fill('ana@example.test')
  await button('Send link').click()
  await button('Send again').click()
  expect(requestPasswordReset).toHaveBeenCalledTimes(2)
})

it('offers the letter again to someone who signs in before confirming the address', async () => {
  const resendConfirmation = vi.fn<AuthGateway['resendConfirmation']>(sent)
  await opened(SignInPage, {
    signIn: () =>
      Promise.resolve({ ok: false, reason: 'refused', code: 'email_not_confirmed' } as const),
    resendConfirmation,
  })
  await field('Email').fill('ana@example.test')
  await page.getByLabelText('Password', { exact: true }).fill('a long phrase')
  await button('Sign in').click()
  await button('Send again').click()
  expect(resendConfirmation).toHaveBeenCalledWith('ana@example.test')
  await expect.element(page.getByRole('heading', { name: 'Check your email' })).toBeVisible()
})

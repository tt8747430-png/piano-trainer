import '@/styles/index.css'
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import { UpProvider } from '@/shared/lib'
import { SignedIn } from '@/shared/lib/account/testing/signed-in'
import { ChangePasswordPage } from './AccountPages'
import { EmailPage } from './EmailPage'

await allLocalesReady()

const open = (form: ReactNode) => {
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => <UpProvider findUp={() => ({ to: '/' })}>{form}</UpProvider>,
    }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  return render(
    <SignedIn>
      <RouterProvider router={router} />
    </SignedIn>,
  )
}

const field = (name: string) => page.getByRole('textbox', { name, exact: true })

it('says what a new password lacks once it is sent, and stops as soon as it is right', async () => {
  await open(<ChangePasswordPage />)
  const short = page.getByText('Use at least 8 characters.')
  const mismatch = page.getByText('The new passwords don’t match.')
  await field('New password').fill('abc')
  await field('Confirm new password').fill('a')
  await expect.element(short).not.toBeInTheDocument()
  await expect.element(mismatch).not.toBeInTheDocument()
  await page.getByRole('button', { name: 'Change password' }).click()
  await expect.element(page.getByText('Enter your current password.')).toBeVisible()
  await expect.element(short).toBeVisible()
  await expect.element(mismatch).toBeVisible()
  await field('New password').fill('abcdefgh')
  await expect.element(short).not.toBeInTheDocument()
})

it.each([
  ['clara', 'Enter an email address, like name@example.com.'],
  ['old@example.com', 'This is your email already.'],
])('says why %s cannot be the new email', async (typed, why) => {
  await open(<EmailPage />)
  await field('New email').fill(typed)
  await expect.element(page.getByText(why)).not.toBeInTheDocument()
  await page.getByRole('button', { name: 'Send confirmation link' }).click()
  await expect.element(page.getByText(why)).toBeVisible()
})

it('says on the page why the email was not changed', async () => {
  await open(<EmailPage />)
  await field('New email').fill('new@example.com')
  await page.getByRole('button', { name: 'Send confirmation link' }).click()
  await expect
    .element(page.getByRole('alert'))
    .toHaveTextContent('You’re offline. Connect to the internet and try again.')
})

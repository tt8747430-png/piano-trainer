import '@/styles/index.css'
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { afterEach, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import { UpProvider } from '@/shared/lib'
import { SignedIn } from '@/shared/lib/account/testing/signed-in'
import { ChangePasswordPage } from './AccountPages'
import { EditProfilePage } from './EditProfilePage'
import { EmailPage } from './EmailPage'

await allLocalesReady()

afterEach(() => {
  vi.restoreAllMocks()
})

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

const save = page.getByRole('button', { name: 'Save changes' })

it('lets a profile be saved when its username could not be checked', async () => {
  await open(<EditProfilePage />)
  await field('Username').fill('clara_w')
  await expect.element(save).toHaveAccessibleDescription('Checking…')
  await expect.element(save).toBeEnabled()
})

it.each([
  ['Name', ' ', 'Enter a name first.'],
  ['Username', 'c', 'Use 3–24 letters, digits or _'],
])('says why a profile with the %s “%s” cannot be saved', async (label, typed, why) => {
  await open(<EditProfilePage />)
  await field(label).fill(typed)
  await expect.element(save).toHaveAccessibleDescription(why)
})

it('keeps a profile open to typing offline, and says why it cannot be saved yet', async () => {
  await open(<EditProfilePage />)
  await expect.element(field('Bio')).toBeVisible()
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
  window.dispatchEvent(new Event('offline'))
  await field('Bio').fill('Learning Bach')
  await expect.element(field('Bio')).toHaveValue('Learning Bach')
  await expect.element(save).toHaveAccessibleDescription('Available when online')
})

it('keeps every letter of the longest username pasted with its @', async () => {
  await open(<EditProfilePage />)
  await field('Username').fill('')
  await field('Username').click()
  document.execCommand('insertText', false, '@abcdefghijklmnopqrstuvwx')
  await expect.element(field('Username')).toHaveValue('abcdefghijklmnopqrstuvwx')
})

import '@/styles/index.css'
import { afterEach, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import type { AuthGateway } from '@/shared/api/auth'
import { allLocalesReady } from '@/shared/i18n'
import { AccountProvider } from '@/shared/lib/account'
import { signedOut, unsynced } from '@/shared/lib/account/testing/ports'
import { AskHost } from '@piano/ui'
import { DeletionGate } from './DeletionGate'

await allLocalesReady()

afterEach(() => vi.restoreAllMocks())

it('says so when the account could not be kept, and closes once it is', async () => {
  let reached = false
  const auth: AuthGateway = {
    ...signedOut,
    current: () =>
      Promise.resolve({ id: 'learner', email: 'a@example.com', name: 'Clara', role: 'learner' }),
    pendingDeletion: () => Promise.resolve({ ok: true, value: '2027-01-20T00:00:00Z' }),
    cancelDeletion: () =>
      Promise.resolve(reached ? { ok: true, value: undefined } : { ok: false, reason: 'offline' }),
  }
  await render(
    <AccountProvider auth={auth} sync={unsynced}>
      <DeletionGate />
      <AskHost />
    </AccountProvider>,
  )
  const keep = page.getByRole('button', { name: 'Keep account' })
  await keep.click()
  await expect.element(page.getByText(/still scheduled for deletion/)).toBeVisible()
  reached = true
  await keep.click()
  await expect.poll(() => page.getByRole('alertdialog').elements().length).toBe(0)
})

it('stays open and says so when signing out failed', async () => {
  let reached = false
  const signOut = vi.fn<AuthGateway['signOut']>(() =>
    Promise.resolve(reached ? { ok: true, value: undefined } : { ok: false, reason: 'offline' }),
  )
  const auth: AuthGateway = {
    ...signedOut,
    current: () =>
      Promise.resolve({ id: 'learner', email: 'a@example.com', name: 'Clara', role: 'learner' }),
    pendingDeletion: () => Promise.resolve({ ok: true, value: '2027-01-20T00:00:00Z' }),
    signOut,
  }
  await render(
    <AccountProvider auth={auth} sync={unsynced}>
      <DeletionGate />
      <AskHost />
    </AccountProvider>,
  )
  const leave = page.getByRole('button', { name: 'Sign out' })
  await leave.click()
  await expect.element(page.getByText(/still signed in/)).toBeVisible()
  reached = true
  await leave.click()
  await expect.poll(() => page.getByRole('alertdialog').elements().length).toBe(0)
  expect(signOut).toHaveBeenCalledTimes(2)
})

it('asks once the network is back when the app was opened offline', async () => {
  const online = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
  const auth: AuthGateway = {
    ...signedOut,
    current: () =>
      Promise.resolve({ id: 'learner', email: 'a@example.com', name: 'Clara', role: 'learner' }),
    pendingDeletion: () =>
      Promise.resolve(
        navigator.onLine
          ? { ok: true, value: '2027-01-20T00:00:00Z' }
          : { ok: false, reason: 'offline' },
      ),
  }
  await render(
    <AccountProvider auth={auth} sync={unsynced}>
      <DeletionGate />
      <AskHost />
    </AccountProvider>,
  )
  online.mockReturnValue(true)
  window.dispatchEvent(new Event('online'))
  await expect.element(page.getByRole('button', { name: 'Keep account' })).toBeVisible()
})

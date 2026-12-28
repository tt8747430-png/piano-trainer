import '@/styles/index.css'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import type { AuthGateway } from '@/shared/api/auth'
import { allLocalesReady } from '@/shared/i18n'
import { AccountProvider } from '@/shared/lib/account'
import { signedOut, unsynced } from '@/shared/lib/account/testing/signed-out-ports'
import { AskHost } from '@piano/ui'
import { DeletionGate } from './DeletionGate'

await allLocalesReady()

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

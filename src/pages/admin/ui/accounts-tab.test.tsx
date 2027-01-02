import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { type AdminPort, createSupabaseAdmin } from '@/shared/api/admin'
import type { AccountRole } from '@/shared/api/auth'
import { allLocalesReady } from '@/shared/i18n'
import { SignedIn } from '@/shared/lib/account/testing/signed-in'
import { AdminProvider } from '@/shared/lib/admin'
import { AccountsTab } from './AccountsTab'

await allLocalesReady()

const unreachable = createSupabaseAdmin(() => Promise.reject(new Error('No server in a test')))

const later = (ms: number) => new Promise((done) => setTimeout(done, ms))

it('ends on the role pressed last, however slow the first answer is', async () => {
  let role: AccountRole = 'learner'
  const waits = [200, 0]
  const admin: AdminPort = {
    ...unreachable,
    accounts: () =>
      Promise.resolve({
        ok: true,
        value: [
          { id: 'u', email: '', name: 'Ula', role, joinedAt: '2026-12-01', lastSignInAt: null },
        ],
      }),
    setRole: async (_, wanted) => {
      await later(waits.shift() ?? 0)
      role = wanted
      return { ok: true, value: undefined }
    },
  }
  await render(
    <SignedIn>
      <AdminProvider admin={admin}>
        <AccountsTab />
      </AdminProvider>
    </SignedIn>,
  )
  await page.getByText('Administrator', { exact: true }).click()
  await page.getByText('Editor', { exact: true }).click()
  await later(400)
  expect(role).toBe('editor')
})

it('leaves your own role to another administrator', async () => {
  const mine = {
    id: 'learner',
    email: '',
    name: 'Clara',
    joinedAt: '2026-12-01',
    lastSignInAt: null,
  }
  const admin: AdminPort = {
    ...unreachable,
    accounts: () => Promise.resolve({ ok: true, value: [{ ...mine, role: 'admin' }] }),
  }
  await render(
    <SignedIn>
      <AdminProvider admin={admin}>
        <AccountsTab />
      </AdminProvider>
    </SignedIn>,
  )
  const learner = page.getByRole('radio', { name: 'Learner' })
  await expect
    .element(learner)
    .toHaveAccessibleDescription('Only another administrator can change your role.')
  await expect.element(learner).toBeDisabled()
})

import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createSupabaseAdmin, type AdminPort } from '@/shared/api/admin'
import { allLocalesReady } from '@/shared/i18n'
import { AdminProvider } from '@/shared/lib/admin'
import { ActivityTab } from './ActivityTab'

await allLocalesReady()

it('does not call people deleted when their names could not be loaded', async () => {
  const admin: AdminPort = {
    ...createSupabaseAdmin(() => Promise.reject(new Error('No server in a test'))),
    activity: () =>
      Promise.resolve({
        ok: true,
        value: [
          {
            adminId: null,
            action: 'set-role',
            target: '0f8fad5b-d9cb-469f-a165-70867728950e',
            name: null,
            memberId: null,
            at: '2026-12-01T10:00:00Z',
          },
        ],
      }),
    accounts: () => Promise.resolve({ ok: false, reason: 'failed' }),
    groups: () => Promise.resolve({ ok: true, value: [] }),
  }
  await render(
    <AdminProvider admin={admin}>
      <ActivityTab />
    </AdminProvider>,
  )
  await expect.element(page.getByText('This didn’t load')).toBeVisible()
  await expect.element(page.getByText('since deleted')).not.toBeInTheDocument()
})

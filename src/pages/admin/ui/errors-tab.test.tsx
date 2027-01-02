import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createSupabaseAdmin, type AdminPort, type ErrorEntry } from '@/shared/api/admin'
import { allLocalesReady } from '@/shared/i18n'
import { AdminProvider } from '@/shared/lib/admin'
import { ErrorsTab } from './ErrorsTab'

await allLocalesReady()

const report = (message: string, stack: string): ErrorEntry => ({
  at: '2026-12-01T10:00:00Z',
  message,
  stack,
  path: '/songs',
  build: 'abc',
})

it('opens only the errors that have a stack to read', async () => {
  const admin: AdminPort = {
    ...createSupabaseAdmin(() => Promise.reject(new Error('No server in a test'))),
    errors: () =>
      Promise.resolve({
        ok: true,
        value: [report('No sound', ''), report('No score', 'at drawScore')],
      }),
  }
  const { container } = await render(
    <AdminProvider admin={admin}>
      <ErrorsTab />
    </AdminProvider>,
  )
  await expect.element(page.getByText('No sound')).toBeVisible()
  const opening = [...container.querySelectorAll('summary')].map((each) => each.textContent)
  expect(opening).toEqual([expect.stringContaining('No score')])
})

import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createSupabaseAdmin, type AdminPort } from '@/shared/api/admin'
import { KEY_TAKEN } from '@/shared/api/network'
import { allLocalesReady } from '@/shared/i18n'
import { AdminProvider } from '@/shared/lib/admin'
import { AskHost } from '@piano/ui'
import '@/styles/index.css'
import { GroupsTab } from './GroupsTab'

await allLocalesReady()

const none = () => Promise.resolve({ ok: true, value: [] } as const)

it('says when a group of that name is there already', async () => {
  const admin: AdminPort = {
    ...createSupabaseAdmin(() => Promise.reject(new Error('No server in a test'))),
    groups: none,
    accounts: none,
    switches: none,
    createGroup: () => Promise.resolve({ ok: false, reason: 'refused', code: KEY_TAKEN }),
  }
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => (
        <AdminProvider admin={admin}>
          <GroupsTab />
          <AskHost />
        </AdminProvider>
      ),
    }),
    history: createMemoryHistory(),
  })
  await render(<RouterProvider router={router} />)
  await page.getByRole('button', { name: 'New group' }).click()
  await page.getByRole('textbox').fill('Teachers')
  await page.getByRole('button', { name: 'Create' }).click()
  await expect.element(page.getByText('Another group already has this name.')).toBeVisible()
})

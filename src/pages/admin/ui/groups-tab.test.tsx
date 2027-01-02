import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { beforeEach, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createSupabaseAdmin, type AdminAccount, type AdminPort } from '@/shared/api/admin'
import { KEY_TAKEN } from '@/shared/api/network'
import { allLocalesReady } from '@/shared/i18n'
import { AdminProvider } from '@/shared/lib/admin'
import { forgetVisits } from '@/shared/lib/visit-memory'
import { AskHost } from '@piano/ui'
import '@/styles/index.css'
import { AdminGroupPage, GroupsTab } from './GroupsTab'

await allLocalesReady()

const none = () => Promise.resolve({ ok: true, value: [] } as const)

const unreachable = createSupabaseAdmin(() => Promise.reject(new Error('No server in a test')))

beforeEach(() => forgetVisits())

async function opened(answers: Partial<AdminPort>, screen: ReactNode) {
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => (
        <AdminProvider admin={{ ...unreachable, switches: none, ...answers }}>
          {screen}
          <AskHost />
        </AdminProvider>
      ),
    }),
    history: createMemoryHistory(),
  })
  await render(<RouterProvider router={router} />)
}

it('says when a group of that name is there already', async () => {
  await opened(
    {
      groups: none,
      accounts: none,
      createGroup: () => Promise.resolve({ ok: false, reason: 'refused', code: KEY_TAKEN }),
    },
    <GroupsTab />,
  )
  await page.getByRole('button', { name: 'New group' }).click()
  await page.getByRole('textbox').fill('Teachers')
  await page.getByRole('button', { name: 'Create' }).click()
  await expect.element(page.getByText('Another group already has this name.')).toBeVisible()
  await page.getByRole('button', { name: 'Cancel' }).click()
})

const clara = (id: string): AdminAccount => ({
  id,
  email: `${id}@example.com`,
  name: 'Clara',
  role: 'learner',
  joinedAt: '2026-12-01',
  lastSignInAt: null,
})

it('asks for the email when two accounts have the typed name', async () => {
  const added: string[] = []
  await opened(
    {
      groups: () => Promise.resolve({ ok: true, value: [{ id: 'g', name: 'Choir', members: [] }] }),
      accounts: () => Promise.resolve({ ok: true, value: [clara('one'), clara('two')] }),
      setMember: (_, userId) => {
        added.push(userId)
        return Promise.resolve({ ok: true, value: undefined })
      },
    },
    <AdminGroupPage id="g" />,
  )
  await page.getByText('Add member').click()
  const field = page.getByRole('textbox')
  const add = page.getByRole('dialog').getByRole('button', { name: 'Add member' })
  await field.fill('Clara')
  await add.click()
  await expect
    .element(page.getByText('Several accounts have this name. Enter the email.'))
    .toBeVisible()
  expect(added).toEqual([])
  await field.fill('two@example.com')
  await add.click()
  await expect.poll(() => added).toEqual(['two'])
})

it('says a change was not saved when the server failed to make it', async () => {
  await opened(
    {
      groups: () =>
        Promise.resolve({ ok: true, value: [{ id: 'g', name: 'Choir', members: ['one'] }] }),
      accounts: () => Promise.resolve({ ok: true, value: [clara('one')] }),
      setMember: () => Promise.resolve({ ok: false, reason: 'failed' }),
    },
    <AdminGroupPage id="g" />,
  )
  await page.getByRole('button', { name: 'More for Clara' }).click()
  await page.getByRole('menuitem', { name: 'Remove' }).click()
  await expect
    .element(page.getByText('The change wasn’t saved. Try again in a moment.'))
    .toBeVisible()
})

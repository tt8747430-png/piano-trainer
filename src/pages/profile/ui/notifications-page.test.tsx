import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { afterEach, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createNotificationsStore, NotificationsStoreProvider } from '@/entities/notification'
import { allLocalesReady } from '@/shared/i18n'
import { createMemoryStorage } from '@/shared/lib'
import { NotificationsPage } from './NotificationsPage'

await allLocalesReady()

afterEach(() => vi.useRealTimers())

it('moves today’s notices under Yesterday when midnight passes with the page open', async () => {
  const evening = new Date(2026, 11, 30, 23, 50)
  vi.useFakeTimers({ toFake: ['Date'], now: evening })
  const store = createNotificationsStore({
    storage: createMemoryStorage(),
    otherTabs: new EventTarget(),
  })
  store.setState({
    notices: [{ id: 'streak:3', kind: 'streak', ref: '3', at: evening.toISOString(), read: false }],
  })
  const router = createRouter({
    routeTree: createRootRoute({ component: NotificationsPage }),
    history: createMemoryHistory(),
  })
  await render(
    <NotificationsStoreProvider store={store}>
      <RouterProvider router={router} />
    </NotificationsStoreProvider>,
  )
  await expect.element(page.getByText('Today', { exact: true })).toBeVisible()
  await expect.element(page.getByRole('button', { name: /Unread/ })).toBeVisible()
  vi.setSystemTime(new Date(2026, 11, 31, 0, 1))
  document.dispatchEvent(new Event('visibilitychange'))
  await expect.element(page.getByText('Yesterday', { exact: true })).toBeVisible()
})

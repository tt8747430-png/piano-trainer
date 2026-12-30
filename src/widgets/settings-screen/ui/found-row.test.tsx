import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { Group, Row } from '@piano/ui'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { SettingsScreen } from './SettingsScreen'

await allLocalesReady()

const ROWS = Array.from({ length: 40 }, (_, at) => `Row ${at + 1}`)

it('brings the setting that was searched for into view and tints it, until another is opened', async () => {
  await page.viewport(390, 700)
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => (
        <SettingsScreen title="A long page">
          <Group>
            {ROWS.map((title) => (
              <Row key={title} setting={title} title={title} />
            ))}
          </Group>
        </SettingsScreen>
      ),
    }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
    scrollRestoration: true,
  })
  await render(<RouterProvider router={router} />)
  const row = (title: string) => page.getByRole('button', { name: title, exact: true })
  await expect.element(row('Row 1')).toBeInViewport()
  await router.navigate({ to: '.', state: { foundSetting: 'Row 38' } })
  await expect.element(row('Row 38')).toBeInViewport({ ratio: 1 })
  await expect.element(row('Row 38')).toHaveAttribute('data-found')
  await router.navigate({ to: '.', state: { foundSetting: 'Row 5' } })
  await expect.element(row('Row 5')).toBeInViewport({ ratio: 1 })
  await expect.element(row('Row 38')).not.toHaveAttribute('data-found')
})

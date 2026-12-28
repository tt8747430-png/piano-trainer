import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { afterEach, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import { PageToolbarHost, PlayButton, ScreenHeader, Toolbar } from '@piano/ui'
import '@/styles/index.css'

await allLocalesReady()

const { innerWidth, innerHeight } = window
afterEach(() => page.viewport(innerWidth, innerHeight))

const nothing = () => undefined

function Tool() {
  return (
    <PageToolbarHost>
      <main className="px-gutter pr-page-toolbar">
        <ScreenHeader title="Tool" back />
        <div data-testid="beats" className="h-70 w-full" />
        <Toolbar at="page" label="Tool">
          <PlayButton label="Start" playing={false} onPlay={nothing} />
        </Toolbar>
      </main>
    </PageToolbarHost>
  )
}

it('keeps the tool clear of its Start button on a phone turned on its side', async () => {
  await page.viewport(844, 390)
  const router = createRouter({
    routeTree: createRootRoute({ component: Tool }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  await render(<RouterProvider router={router} />)
  const start = page.getByRole('button', { name: 'Start' })
  await expect.element(start).toBeVisible()
  const gap = () =>
    start.element().getBoundingClientRect().left -
    page.getByTestId('beats').element().getBoundingClientRect().right
  await expect.poll(gap).toBeGreaterThanOrEqual(0)
  expect(gap()).toBeLessThan(40)
})

it('puts Start in the page’s bar on a laptop, off the page', async () => {
  await page.viewport(1280, 720)
  const router = createRouter({
    routeTree: createRootRoute({ component: Tool }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  await render(<RouterProvider router={router} />)
  const start = page.getByRole('button', { name: 'Start' })
  await expect.element(start).toBeVisible()
  expect(start.element().closest('header')).not.toBeNull()
})

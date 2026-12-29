import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { Suspense, use, useState } from 'react'
import { flushSync } from 'react-dom'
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

function LateHeader() {
  const [shown, setShown] = useState({ toolbar: false, header: false })
  const open = () => {
    flushSync(() => setShown({ toolbar: true, header: false }))
    flushSync(() => setShown({ toolbar: true, header: true }))
  }
  return (
    <PageToolbarHost>
      {shown.header ? <ScreenHeader title="Tool" back /> : null}
      <button type="button" onClick={open}>
        Open
      </button>
      {shown.toolbar ? (
        <Toolbar at="page" label="Tool">
          <PlayButton label="Start" playing={false} onPlay={nothing} />
        </Toolbar>
      ) : null}
    </PageToolbarHost>
  )
}

it('leaves no room at the foot once its buttons have moved into the page’s bar', async () => {
  await page.viewport(1280, 720)
  const router = createRouter({
    routeTree: createRootRoute({ component: LateHeader }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  await render(<RouterProvider router={router} />)
  await page.getByRole('button', { name: 'Open' }).click()
  const start = page.getByRole('button', { name: 'Start' })
  await expect.element(start).toBeVisible()
  expect(start.element().closest('header')).not.toBeNull()
  await new Promise((done) => setTimeout(done, 100))
  expect(document.documentElement.style.getPropertyValue('--page-toolbar-block')).toBe('0px')
})

const neverHere = new Promise<never>(nothing)

function AwaitedPage(): never {
  return use(neverHere)
}

function Leaving() {
  const [left, setLeft] = useState(false)
  return (
    <PageToolbarHost>
      <button type="button" onClick={() => setLeft(true)}>
        Leave
      </button>
      <Suspense fallback={<p>Waiting</p>}>
        <Toolbar at="page" label="Tool">
          <PlayButton label="Start" playing={false} onPlay={nothing} />
        </Toolbar>
        {left ? <AwaitedPage /> : null}
      </Suspense>
    </PageToolbarHost>
  )
}

it('shows no empty bar at the foot while the next page is awaited', async () => {
  await page.viewport(402, 760)
  const { container } = await render(<Leaving />)
  const host = () => container.querySelector('[data-slot=page-toolbar-host]')
  await expect.element(page.getByRole('button', { name: 'Start' })).toBeVisible()
  expect(host()).toBeVisible()
  await page.getByRole('button', { name: 'Leave' }).click()
  await expect.element(page.getByText('Waiting')).toBeVisible()
  expect(host()).not.toBeVisible()
})

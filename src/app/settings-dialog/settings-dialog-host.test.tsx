import '@/styles/index.css'
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { EmailPage } from '@/pages/settings'
import { allLocalesReady } from '@/shared/i18n'
import { SignedOut } from '@/shared/lib/account/testing/signed-out'
import { opensAsDialog } from './background'
import { SettingsDialogHost } from './SettingsDialogHost'

await allLocalesReady()

vi.mock('../routes/with-words', async () => {
  const { SettingsDialog } = await import('@/widgets/settings-screen')
  const { EmailPage } = await import('@/pages/settings')
  return {
    settingsScreens: () =>
      Promise.resolve({
        SettingsDialog,
        GeneralPage: () => <p>General page</p>,
        AboutPage: () => <p>About page</p>,
        EmailPage,
      }),
    adminScreens: () => Promise.resolve({}),
  }
})

let was = { width: 0, height: 0 }

beforeEach(() => {
  was = { width: window.innerWidth, height: window.innerHeight }
})

afterEach(() => page.viewport(was.width, was.height))

async function open(entries: string[], width: number) {
  await page.viewport(width, 800)
  const root = createRootRoute({
    component: () => (
      <>
        <Outlet />
        <SettingsDialogHost />
      </>
    ),
  })
  const place = (path: string, name: string) =>
    createRoute({ getParentRoute: () => root, path, component: () => <h1>{name}</h1> })
  const settings = (path: string, name: string) =>
    createRoute({
      getParentRoute: () => root,
      path,
      ...opensAsDialog,
      component: () => <h1>{name}</h1>,
    })
  const history = createMemoryHistory({ initialEntries: entries.slice(0, 1) })
  const make = () =>
    createRouter({
      routeTree: root.addChildren([
        place('/', 'Behind: Learn'),
        place('/songs', 'Behind: Songs'),
        settings('/settings', 'Behind: Settings'),
        settings('/settings/about', 'Behind: About'),
        createRoute({
          getParentRoute: () => root,
          path: '/settings/account/email',
          ...opensAsDialog,
          component: EmailPage,
        }),
      ]),
      history,
    })
  const show = (router: ReturnType<typeof make>) =>
    render(
      <SettingsStoreProvider store={createSettingsStore()}>
        <SignedOut>
          <RouterProvider router={router} />
        </SignedOut>
      </SettingsStoreProvider>,
    )
  const router = make()
  const screen = await show(router)
  for (const entry of entries.slice(1)) await router.navigate({ href: entry })
  const reload = async () => {
    await screen.unmount()
    await show(make())
  }
  return { history, reload }
}

const settingsWindow = page.getByRole('dialog')
const closed = () => expect.poll(() => settingsWindow.elements().length).toBe(0)

it('shows the page Settings was opened over once the window is wide', async () => {
  const { history } = await open(['/songs', '/settings', '/settings/about'], 402)
  await expect.element(page.getByText('Behind: About')).toBeVisible()
  await page.viewport(1280, 800)
  await expect.element(settingsWindow).toBeVisible()
  await expect.poll(() => page.getByText('Behind: Songs').elements().length).toBe(1)
  expect(page.getByText('Behind: About').elements()).toHaveLength(0)
  await settingsWindow.getByRole('button', { name: 'Close' }).click()
  await closed()
  expect(history.location.pathname).toBe('/songs')
})

it('closes at the first press when the page was reloaded inside Settings', async () => {
  const { history, reload } = await open(['/songs', '/settings', '/settings/about'], 1280)
  await expect.element(settingsWindow).toBeVisible()
  await reload()
  await expect.element(settingsWindow).toBeVisible()
  await settingsWindow.getByRole('button', { name: 'Close' }).click()
  await closed()
  expect(history.location.pathname).toBe('/songs')
  expect(history.location.state.__TSR_index).toBe(0)
})

for (const [from, to] of [
  [820, 1280],
  [1280, 820],
] as const)
  it(`keeps what was typed when a window ${from} wide turns, and forgets it at the next visit`, async () => {
    const { history } = await open(['/songs', '/settings/account/email'], from)
    const field = page.getByRole('textbox')
    await field.fill('new@example.com')
    await page.viewport(to, 800)
    await expect.poll(() => settingsWindow.elements().length).toBe(to > from ? 1 : 0)
    await expect.element(field).toHaveValue('new@example.com')
    history.back()
    await expect.element(page.getByText('Behind: Songs')).toBeVisible()
    await closed()
    history.push('/settings/account/email')
    await expect.element(field).toHaveValue('')
  })

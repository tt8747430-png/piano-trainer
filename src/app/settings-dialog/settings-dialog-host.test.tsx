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
import { ChangePasswordPage, EditProfilePage, EmailPage } from '@/pages/settings'
import { allLocalesReady } from '@/shared/i18n'
import { SignedIn } from '@/shared/lib/account/testing/signed-in'
import { SignedOut } from '@/shared/lib/account/testing/signed-out'
import { IN_PLACE } from '@/shared/lib'
import { FullScreenLayout } from '../FullScreenLayout'
import { opensAsDialog } from './background'
import { SettingsDialogHost } from './SettingsDialogHost'

await allLocalesReady()

const network = vi.hoisted(() => ({ lost: false }))

vi.mock('../routes/with-words', async () => {
  const { SettingsDialog } = await import('@/widgets/settings-screen')
  const { EditProfilePage, EmailPage } = await import('@/pages/settings')
  return {
    settingsScreens: () =>
      network.lost
        ? Promise.reject(new Error('Failed to fetch'))
        : Promise.resolve({
            SettingsDialog,
            GeneralPage: () => <p>General page</p>,
            AboutPage: () => <p>About page</p>,
            EmailPage,
            EditProfilePage,
          }),
    adminScreens: () => Promise.resolve({}),
  }
})

let was = { width: 0, height: 0 }

beforeEach(() => {
  was = { width: window.innerWidth, height: window.innerHeight }
})

afterEach(() => page.viewport(was.width, was.height))

async function open(entries: string[], width: number, Account = SignedOut) {
  await page.viewport(width, 800)
  const root = createRootRoute()
  const shell = createRoute({
    getParentRoute: () => root,
    id: 'shell',
    component: () => (
      <>
        <Outlet />
        <SettingsDialogHost />
      </>
    ),
  })
  const fullScreen = createRoute({
    getParentRoute: () => root,
    id: 'full-screen',
    component: FullScreenLayout,
  })
  const onFullScreen = (path: string, name: string) =>
    createRoute({ getParentRoute: () => fullScreen, path, component: () => <h1>{name}</h1> })
  const place = (path: string, name: string) =>
    createRoute({ getParentRoute: () => shell, path, component: () => <h1>{name}</h1> })
  const settings = (path: string, name: string) =>
    createRoute({
      getParentRoute: () => shell,
      path,
      ...opensAsDialog,
      component: () => <h1>{name}</h1>,
    })
  const history = createMemoryHistory({ initialEntries: entries.slice(0, 1) })
  const make = () =>
    createRouter({
      routeTree: root.addChildren([
        fullScreen.addChildren([
          onFullScreen('/edit', 'Behind: Editor'),
          onFullScreen('/account/sign-in', 'Behind: Sign in'),
        ]),
        shell.addChildren([
          place('/', 'Behind: Learn'),
          place('/songs', 'Behind: Songs'),
          settings('/settings', 'Behind: Settings'),
          settings('/settings/about', 'Behind: About'),
          ...[
            { path: '/settings/account/email', component: EmailPage },
            { path: '/settings/account/profile', component: EditProfilePage },
            { path: '/settings/account/password', component: ChangePasswordPage },
          ].map((shown) =>
            createRoute({ getParentRoute: () => shell, ...opensAsDialog, ...shown }),
          ),
        ]),
      ]),
      history,
    })
  const show = (router: ReturnType<typeof make>) =>
    render(
      <SettingsStoreProvider store={createSettingsStore()}>
        <Account>
          <RouterProvider router={router} />
        </Account>
      </SettingsStoreProvider>,
    )
  const router = make()
  const screen = await show(router)
  for (const entry of entries.slice(1)) await router.navigate({ href: entry })
  const reload = async () => {
    await screen.unmount()
    await show(make())
  }
  return { history, router, reload }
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

it('opens over a full-screen page and closes back to it', async () => {
  const { history } = await open(['/songs', '/edit?takes=true', '/settings/about'], 1280)
  await expect.element(settingsWindow).toBeVisible()
  await expect.poll(() => page.getByText('Behind: Editor').elements().length).toBe(1)
  await settingsWindow.getByRole('button', { name: 'Close' }).click()
  await closed()
  expect(history.location.href).toBe('/edit?takes=true')
})

it('stays open while the page under it changes, and closes to the page as it is now', async () => {
  const { history, router } = await open(['/songs', '/edit?tempo=60', '/settings/about'], 1280)
  await expect.element(settingsWindow).toBeVisible()
  await router.navigate({ href: '/edit?tempo=66', ...IN_PLACE })
  await expect.poll(() => history.location.href).toBe('/edit?tempo=66')
  await expect.element(settingsWindow).toBeVisible()
  await settingsWindow.getByRole('button', { name: 'Close' }).click()
  await closed()
  await expect.poll(() => history.location.href).toBe('/edit?tempo=66')
  history.back()
  await expect.poll(() => history.location.href).toBe('/songs')
})

it('opens over the page before signing in, never over the sign-in page', async () => {
  const { history } = await open(['/songs', '/account/sign-in', '/settings/about'], 1280)
  await expect.element(settingsWindow).toBeVisible()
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

for (const { from, to, path, label, typed, first } of [
  { from: 820, to: 1280, path: 'email', label: 'New email', typed: 'new@example.com', first: '' },
  { from: 1280, to: 820, path: 'profile', label: 'Name', typed: 'Clara S.', first: 'Clara' },
])
  it(`keeps the ${path} typed when a window ${from} wide turns, and forgets it at the next visit`, async () => {
    const { history } = await open(['/songs', `/settings/account/${path}`], from, SignedIn)
    const field = page.getByRole('textbox', { name: label, exact: true })
    await field.fill(typed)
    await page.viewport(to, 800)
    await expect.poll(() => settingsWindow.elements().length).toBe(to > from ? 1 : 0)
    await expect.element(field).toHaveValue(typed)
    history.back()
    await expect.element(page.getByText('Behind: Songs')).toBeVisible()
    await closed()
    history.push(`/settings/account/${path}`)
    await expect.element(field).toHaveValue(first)
  })

for (const path of ['email', 'profile', 'password'])
  it(`offers signing in on the ${path} page when nobody is signed in`, async () => {
    await open(['/songs', `/settings/account/${path}`], 402)
    await expect.element(page.getByText('You’re not signed in')).toBeVisible()
    await expect.element(page.getByRole('link', { name: 'Create account' })).toBeVisible()
    expect(page.getByRole('textbox').elements()).toHaveLength(0)
  })

it('asks for its code again when opened, after the first try failed', async () => {
  network.lost = true
  const { router } = await open(['/songs'], 1280)
  await expect.element(page.getByText('Behind: Songs')).toBeVisible()
  network.lost = false
  await router.navigate({ href: '/settings/about' })
  await expect.element(settingsWindow).toBeVisible()
})

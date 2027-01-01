import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { afterEach, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { allLocalesReady } from '@/shared/i18n'
import { setKeyboard } from '@/features/playback'
import { setScoreView } from '@/features/preferences'
import { elementsIn } from '@piano/ui/lib'
import '@/styles/index.css'
import { RoutePending, type PendingShape } from './RoutePending'

await allLocalesReady()
const { innerWidth, innerHeight } = window
afterEach(() => page.viewport(innerWidth, innerHeight))

const wait = (pending: PendingShape, path = '/loading', settings = createSettingsStore()) => {
  const root = createRootRoute()
  const waiting = createRoute({
    getParentRoute: () => root,
    path,
    component: RoutePending,
    staticData: { pending },
  })
  const router = createRouter({
    routeTree: root.addChildren([waiting]),
    history: createMemoryHistory({ initialEntries: [path] }),
  })
  return render(
    <SettingsStoreProvider store={settings}>
      <RouterProvider router={router} />
    </SettingsStoreProvider>,
  )
}

const SHAPES: readonly PendingShape[] = [
  'rows',
  'songs',
  'all-songs',
  'playlist',
  'shared-playlist',
  'group',
  'profile',
  'learn',
  'explore',
  'practice',
  'courses',
  'terms',
  'level',
  'text',
  'form',
  'player',
  'docs',
]

it.each(SHAPES)('says once that the page is loading: %s', async (shape) => {
  await wait(shape)
  await expect.element(page.getByRole('status')).toHaveAccessibleName('Loading')
  expect(page.getByRole('status').elements()).toHaveLength(1)
})

it.each([
  ['a laptop', 1440, 900, '3d', 217],
  ['a phone held sideways', 844, 390, '3d', 96],
  ['an upright phone with the flat piano', 390, 844, '2d', 164],
] as const)(
  'keeps the room the song’s keyboard takes on %s',
  async (_, width, height, view, px) => {
    await page.viewport(width, height)
    const settings = createSettingsStore()
    setKeyboard(settings, { view })
    await wait('player', '/play/a', settings)
    await expect.element(page.getByRole('status')).toBeInTheDocument()
    const keys = elementsIn(document, '.skeleton', HTMLElement).at(-1)
    expect(keys?.clientHeight).toBe(px)
  },
)

it('keeps no room for a keyboard that is off in the player', async () => {
  const settings = createSettingsStore()
  setScoreView(settings, { keys: false })
  await wait('player', '/play/a', settings)
  await expect.element(page.getByRole('status')).toBeInTheDocument()
  const heights = elementsIn(document, '.skeleton', HTMLElement).map((each) => each.clientHeight)
  expect(heights).not.toContain(217)
})

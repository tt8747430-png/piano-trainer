import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router'
import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { useShownLocation } from './use-shown-location'

function Shell() {
  const { pathname } = useShownLocation()
  return (
    <main data-shown={pathname}>
      <Outlet />
    </main>
  )
}

it('names the page on screen by the time the router restores its scroll', async () => {
  const root = createRootRoute({ component: Shell })
  const router = createRouter({
    routeTree: root.addChildren([
      createRoute({ getParentRoute: () => root, path: '/', component: () => 'Learn' }),
      createRoute({ getParentRoute: () => root, path: '/level', component: () => 'Level' }),
    ]),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  await render(<RouterProvider router={router} />)
  const shown = () => document.querySelector('main')?.dataset.shown
  await expect.poll(shown).toBe('/')
  const atRestore: (string | undefined)[] = []
  router.subscribe('onRendered', () => atRestore.push(shown()))
  router.history.push('/level')
  await expect.poll(() => atRestore).toEqual(['/level'])
})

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
import { page } from 'vitest/browser'
import { UpProvider } from './up-provider'
import { useLeaveDeleted } from './use-up'

function Song({ onLeft }: { onLeft: () => void }) {
  const leave = useLeaveDeleted()
  return (
    <button
      type="button"
      onClick={() => void leave(['/songs/minuet'], { to: '/songs' }).then(onLeft)}
    >
      Delete
    </button>
  )
}

it.each([
  ['the list it was opened from', ['/songs/all?key=G', '/songs/minuet'], '/songs/all?key=G'],
  [
    'the list, past the other screens of the song',
    ['/songs/all', '/songs/minuet', '/songs/minuet/edit', '/songs/minuet?settings=true'],
    '/songs/all',
  ],
  ['the page above it when it was opened by its address', ['/songs/minuet'], '/songs'],
])('after deleting a song shows %s', async (_, visited, shown) => {
  const left: string[] = []
  const root = createRootRoute({
    component: () => (
      <UpProvider findUp={() => ({ to: '/songs' })}>
        <Outlet />
      </UpProvider>
    ),
  })
  const song = () => <Song onLeft={() => left.push(router.state.resolvedLocation?.href ?? '')} />
  const [first = '', ...rest] = visited
  const router = createRouter({
    history: createMemoryHistory({ initialEntries: [first] }),
    routeTree: root.addChildren([
      createRoute({ getParentRoute: () => root, path: '/songs' }),
      createRoute({ getParentRoute: () => root, path: '/songs/all' }),
      createRoute({ getParentRoute: () => root, path: '/songs/minuet', component: song }),
      createRoute({ getParentRoute: () => root, path: '/songs/minuet/edit', component: song }),
    ]),
  })
  await render(<RouterProvider router={router} />)
  for (const href of rest) await router.navigate({ href })
  await page.getByRole('button', { name: 'Delete' }).click()
  await expect.poll(() => left).toEqual([shown])
  expect(router.history.location.href).toBe(shown)
})

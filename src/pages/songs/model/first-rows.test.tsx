import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { useFirstRows } from './use-first-rows'

const SONGS = Array.from({ length: 400 }, (_, i) => i)

it('draws the first rows at once and the rest after, and all at once on Back', async () => {
  const drawn: number[] = []
  function List() {
    const first = useFirstRows()
    const rows = first(SONGS)
    drawn.push(rows.length)
    return <p>{`${rows.length} rows`}</p>
  }
  const root = createRootRoute({ component: Outlet })
  const router = createRouter({
    routeTree: root.addChildren([
      createRoute({ getParentRoute: () => root, path: '/', component: List }),
      createRoute({ getParentRoute: () => root, path: '/song', component: () => <p>A song</p> }),
    ]),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  await render(<RouterProvider router={router} />)
  await expect.element(page.getByText('400 rows')).toBeVisible()
  expect(drawn[0]).toBe(40)

  router.history.push('/song')
  await expect.element(page.getByText('A song')).toBeVisible()
  drawn.length = 0
  router.history.back()
  await expect.element(page.getByText('400 rows')).toBeVisible()
  expect(drawn[0]).toBe(400)
})

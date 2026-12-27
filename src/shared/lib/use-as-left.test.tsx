import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createAsLeft } from './use-as-left'

it('shows on Back what the page showed when it was left, and the newest on a new visit', async () => {
  let recent = 'nothing yet'
  const useAsLeft = createAsLeft<string>()
  function List() {
    return <p>Recent: {useAsLeft(recent)}</p>
  }
  const root = createRootRoute()
  const router = createRouter({
    routeTree: root.addChildren([
      createRoute({ getParentRoute: () => root, path: '/list', component: List }),
      createRoute({ getParentRoute: () => root, path: '/item', component: () => <p>Item</p> }),
    ]),
    history: createMemoryHistory({ initialEntries: ['/list'] }),
  })
  await render(<RouterProvider router={router} />)
  await expect.element(page.getByText('Recent: nothing yet')).toBeVisible()
  await router.navigate({ href: '/item' })
  await expect.element(page.getByText('Item')).toBeVisible()
  recent = 'Rock cadence'
  router.history.back()
  await expect.element(page.getByText('Recent: nothing yet')).toBeVisible()
  await router.navigate({ href: '/item' })
  await expect.element(page.getByText('Item')).toBeVisible()
  await router.navigate({ href: '/list' })
  await expect.element(page.getByText('Recent: Rock cadence')).toBeVisible()
})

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
import { createVisitState } from './use-visit-state'

it('shows on Back what the page showed when it was left, and the newest on a new visit', async () => {
  let recent = 'nothing yet'
  const useRecent = createVisitState<string>()
  const useOpen = createVisitState<boolean>()
  function List() {
    const [shown] = useRecent('recent', recent)
    const [open, setOpen] = useOpen('all', false)
    return (
      <>
        <p>Recent: {shown}</p>
        <button onClick={() => setOpen(true)}>{open ? 'All shown' : 'Show all'}</button>
      </>
    )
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
  await page.getByRole('button', { name: 'Show all' }).click()
  await expect.element(page.getByText('All shown')).toBeVisible()
  await router.navigate({ href: '/item' })
  await expect.element(page.getByText('Item')).toBeVisible()
  recent = 'Rock cadence'
  router.history.back()
  await expect.element(page.getByText('Recent: nothing yet')).toBeVisible()
  await expect.element(page.getByText('All shown')).toBeVisible()
  await router.navigate({ href: '/item' })
  await expect.element(page.getByText('Item')).toBeVisible()
  await router.navigate({ href: '/list' })
  await expect.element(page.getByText('Recent: Rock cadence')).toBeVisible()
  await expect.element(page.getByText('Show all')).toBeVisible()
})

it('keeps a choice that was taken back, not the one the page starts with', async () => {
  const useChosen = createVisitState<string | null>()
  function List() {
    const [chosen, choose] = useChosen('song', 'Minuet')
    return <button onClick={() => choose(null)}>{chosen ?? 'No song'}</button>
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
  await page.getByRole('button', { name: 'Minuet' }).click()
  await expect.element(page.getByText('No song')).toBeVisible()
  await router.navigate({ href: '/item' })
  await expect.element(page.getByText('Item')).toBeVisible()
  router.history.back()
  await expect.element(page.getByText('No song')).toBeVisible()
})

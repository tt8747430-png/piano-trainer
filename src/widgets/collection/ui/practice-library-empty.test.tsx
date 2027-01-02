import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { ALL, LIBRARY_FILTERS_OFF, type PracticeLibraryView } from '@/features/manage-items'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { PracticeLibraryEmpty } from './PracticeLibraryEmpty'

await allLocalesReady()

const SEARCHED: PracticeLibraryView = {
  q: 'waltz',
  sort: 'name',
  place: ALL,
  ...LIBRARY_FILTERS_OFF,
}

it.each([
  ['Clear search', false],
  ['Clear filters', true],
])('offers “%s” for what it clears', async (name, filtered) => {
  const onClear = vi.fn()
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => (
        <PracticeLibraryEmpty
          kind="accompaniment"
          view={SEARCHED}
          place={ALL}
          filtering
          filtered={filtered}
          onClear={onClear}
        />
      ),
    }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  await render(<RouterProvider router={router} />)
  await page.getByRole('button', { name, exact: true }).click()
  expect(onClear).toHaveBeenCalledOnce()
})

import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { midi, note } from '@/shared/lib/music'
import { ReviewLink } from './ReviewLink'

it('opens the interval that was missed, not only its starting note', async () => {
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => (
        <ReviewLink
          question={{
            mode: 'build-interval',
            interval: 'm2',
            low: midi(65),
            high: midi(66),
            lowNote: note('F'),
            highNote: note('G', -1),
            way: 'up',
          }}
        >
          Review
        </ReviewLink>
      ),
    }),
    history: createMemoryHistory(),
  })
  await render(<RouterProvider router={router} />)
  await expect
    .element(page.getByRole('link', { name: 'Review' }))
    .toHaveAttribute('href', '/practice/intervals?root=F&iv=m2&way=up')
})

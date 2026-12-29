import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { PieceAbout } from './PieceAbout'

await allLocalesReady()

const SHORT = 'A slow waltz.'
const LONG = Array(20).fill('A slow waltz from the notebook.').join(' ')

async function about(note: string) {
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => (
        <div style={{ width: 300 }}>
          <PieceAbout
            entry={{
              id: 'waltz',
              kind: 'listing',
              title: 'Waltz',
              key: 'C',
              meter: '3/4',
              note: { en: note, ru: note },
            }}
          />
        </div>
      ),
    }),
    history: createMemoryHistory(),
  })
  await render(<RouterProvider router={router} />)
  await expect.element(page.getByText(note)).toBeVisible()
}

const more = page.getByRole('button', { name: 'More' })

it('offers no More when the whole text is shown', async () => {
  await about(SHORT)
  await expect.element(more).not.toBeInTheDocument()
})

it('offers More when some of the text is hidden, and shows all of it', async () => {
  await about(LONG)
  const text = page.getByText(LONG).element()
  const folded = text.clientHeight
  await more.click()
  await expect.poll(() => text.clientHeight).toBeGreaterThan(folded)
  await expect.element(more).not.toBeInTheDocument()
})

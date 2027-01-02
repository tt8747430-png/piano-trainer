import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import type { ComponentProps } from 'react'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { PublicLibraryForm } from './PublicLibraryForm'

await allLocalesReady()

const done = () => Promise.resolve()
const PUBLISHED: ComponentProps<typeof PublicLibraryForm>['publishing'] = {
  state: 'published',
  said: null,
  busy: false,
  signedIn: true,
  authorName: 'Ann',
  authorPicture: null,
  publicId: 'public-1',
  hidden: false,
  face: {
    title: 'Waltz',
    composer: '',
    type: 'original',
    tags: [],
    description: '',
    licence: 'cc-by',
  },
  details: 'read',
  readAgain: () => undefined,
  saves: 0,
  publish: done,
  unpublish: done,
}

function shown(publishing: typeof PUBLISHED) {
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => (
        <PublicLibraryForm
          item={{ id: 'waltz', kind: 'song', title: 'Waltz', meta: {} }}
          publishing={publishing}
        />
      ),
    }),
    history: createMemoryHistory(),
  })
  return render(<RouterProvider router={router} />)
}

it.each([
  [false, 'can be pressed'],
  [true, 'can’t be pressed again'],
])('Unpublish while working is %s: it %s', async (busy) => {
  await shown({ ...PUBLISHED, busy })
  const unpublish = page.getByRole('button', { name: 'Unpublish' })
  await (busy ? expect.element(unpublish).toBeDisabled() : expect.element(unpublish).toBeEnabled())
})

it('tells an author whose song an editor hid, and offers no link others cannot open', async () => {
  await shown({ ...PUBLISHED, hidden: true })
  await expect.element(page.getByText('Hidden by an editor')).toBeVisible()
  await expect.element(page.getByText('In the Public library')).not.toBeInTheDocument()
  await expect.element(page.getByRole('button', { name: 'Copy link' })).not.toBeInTheDocument()
})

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

it.each([
  [false, 'can be pressed'],
  [true, 'can’t be pressed again'],
])('Unpublish while working is %s: it %s', async (busy) => {
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => (
        <PublicLibraryForm
          item={{ id: 'waltz', kind: 'song', title: 'Waltz', meta: {} }}
          publishing={{ ...PUBLISHED, busy }}
        />
      ),
    }),
    history: createMemoryHistory(),
  })
  await render(<RouterProvider router={router} />)
  const unpublish = page.getByRole('button', { name: 'Unpublish' })
  await (busy ? expect.element(unpublish).toBeDisabled() : expect.element(unpublish).toBeEnabled())
})

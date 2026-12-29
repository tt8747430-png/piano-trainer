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
import { allLocalesReady } from '@/shared/i18n'
import { SignedOut } from '@/shared/lib/account/testing/signed-out'
import '@/styles/index.css'
import { ExampleEditorPage } from './ExampleEditorPage'

await allLocalesReady()

it('has a way out for someone who cannot edit lessons', async () => {
  const root = createRootRoute()
  const fullScreen = createRoute({ getParentRoute: () => root, id: 'full-screen' })
  const example = createRoute({
    getParentRoute: () => fullScreen,
    path: '/lessons/$lessonId/example',
    component: ExampleEditorPage,
  })
  const router = createRouter({
    routeTree: root.addChildren([fullScreen.addChildren([example])]),
    history: createMemoryHistory({ initialEntries: ['/lessons/first-steps/example?n=0'] }),
  })
  await render(
    <SignedOut>
      <RouterProvider router={router} />
    </SignedOut>,
  )
  await expect.element(page.getByText('Only editors can change this')).toBeVisible()
  await expect.element(page.getByRole('button', { name: /^(Close|Back)$/ })).toBeVisible()
})

import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { Toaster } from '@piano/ui'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import type { Journey } from '@/entities/lesson'
import {
  catalogSongSource,
  composeSongs,
  createPiecesStore,
  PiecesStoreProvider,
  SongsProvider,
} from '@/entities/piece'
import { EMPTY_CONTENT_EDITING } from '@/shared/api/content-editing/testing/empty'
import { allLocalesReady } from '@/shared/i18n'
import { ContentEditingProvider } from '@/shared/lib/content-editing'
import '@/styles/index.css'
import { LevelEditor } from './LevelEditor'

await allLocalesReady()

const pieces = createPiecesStore()
const songs = composeSongs([catalogSongSource])
const chapter = (id: string, en: string) => ({ id, title: { en, ru: en }, steps: [] })
const LEVEL: Journey = {
  id: 'foundations',
  stage: 'beginner',
  title: { en: 'Foundations', ru: 'Основы' },
  goal: { en: 'Read and play.', ru: 'Читать и играть.' },
  chapters: [chapter('first', 'First sounds'), chapter('second', 'Both hands')],
}

it('takes the Undo of a removed chapter away when the level is left', async () => {
  await render(<Toaster />)
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => (
        <PiecesStoreProvider store={pieces}>
          <SongsProvider repository={songs}>
            <LevelEditor journey={LEVEL} bar={(actions) => actions} />
          </SongsProvider>
        </PiecesStoreProvider>
      ),
    }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  const { unmount } = await render(
    <ContentEditingProvider editing={EMPTY_CONTENT_EDITING}>
      <RouterProvider router={router} />
    </ContentEditingProvider>,
  )
  await page.getByRole('button', { name: 'Remove Both hands' }).click()
  const undo = page.getByRole('button', { name: 'Undo' })
  await expect.element(undo).toBeVisible()
  await unmount()
  await expect.element(undo).not.toBeInTheDocument()
})

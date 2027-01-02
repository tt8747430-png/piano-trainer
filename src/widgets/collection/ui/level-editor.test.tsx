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
import {
  catalogLessonSource,
  composeLessons,
  LessonsProvider,
  type Journey,
} from '@/entities/lesson'
import {
  catalogSongSource,
  composeSongs,
  createPiecesStore,
  PiecesStoreProvider,
  SongsProvider,
} from '@/entities/piece'
import { filesContent } from '@/shared/api/content'
import type { ContentEditingPort } from '@/shared/api/content-editing'
import { EMPTY_CONTENT_EDITING } from '@/shared/api/content-editing/testing/empty'
import { allLocalesReady } from '@/shared/i18n'
import { ContentEditingProvider } from '@/shared/lib/content-editing'
import '@/styles/index.css'
import { LevelEditor } from './LevelEditor'

await allLocalesReady()

const pieces = createPiecesStore()
const songs = composeSongs([catalogSongSource])
const lessons = composeLessons([catalogLessonSource(filesContent())])
const chapter = (id: string, en: string) => ({ id, title: { en, ru: en }, steps: [] })
const LEVEL: Journey = {
  id: 'foundations',
  stage: 'beginner',
  title: { en: 'Foundations', ru: 'Основы' },
  goal: { en: 'Read and play.', ru: 'Читать и играть.' },
  chapters: [chapter('first', 'First sounds'), chapter('second', 'Both hands')],
}

async function opened(answers: Partial<ContentEditingPort> = {}) {
  await render(<Toaster />)
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => (
        <PiecesStoreProvider store={pieces}>
          <SongsProvider repository={songs}>
            <LessonsProvider repository={lessons}>
              <LevelEditor journey={LEVEL} bar={(actions) => actions} />
            </LessonsProvider>
          </SongsProvider>
        </PiecesStoreProvider>
      ),
    }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  return render(
    <ContentEditingProvider editing={{ ...EMPTY_CONTENT_EDITING, ...answers }}>
      <RouterProvider router={router} />
    </ContentEditingProvider>,
  )
}

it('takes the Undo of a removed chapter away when the level is left', async () => {
  const { unmount } = await opened()
  await page.getByRole('button', { name: 'Remove Both hands' }).click()
  const undo = page.getByRole('button', { name: 'Undo' })
  await expect.element(undo).toBeVisible()
  await unmount()
  await expect.element(undo).not.toBeInTheDocument()
})

it('says a lesson was not made because there is no connection', async () => {
  await opened({ create: async () => ({ ok: false, reason: 'offline' }) })
  await page.getByRole('button', { name: 'Add lesson' }).first().click()
  await page.getByRole('textbox', { name: 'Name' }).fill('Left hand')
  await page.getByRole('button', { name: 'Create' }).click()
  await expect
    .element(page.getByText('You’re offline. Try again when you reconnect.'))
    .toBeVisible()
})

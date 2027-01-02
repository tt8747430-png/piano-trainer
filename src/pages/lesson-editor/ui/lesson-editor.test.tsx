import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { afterEach, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createPersonalStore, personalLessonSource } from '@/entities/course'
import { composeLessons, LessonsProvider, useLesson, useLessonEditing } from '@/entities/lesson'
import { allLocalesReady, i18n } from '@/shared/i18n'
import { PageToolbarHost } from '@piano/ui'
import '@/styles/index.css'
import { LessonEditor } from './LessonEditor'

await allLocalesReady()
afterEach(() => i18n.changeLanguage('en'))

const lessons = composeLessons([personalLessonSource(createPersonalStore())])

function Editor({ id }: { id: string }) {
  const lesson = useLesson(id)
  const editing = useLessonEditing(id)
  return lesson && editing ? (
    <LessonEditor
      lesson={lesson}
      source={{ kind: 'personal', editing }}
      back
      toLesson={<a href="/">Lesson</a>}
    />
  ) : null
}

it('keeps what was just typed in an own lesson when the language changes', async () => {
  const id = lessons.making?.create('Evening') ?? ''
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => (
        <LessonsProvider repository={lessons}>
          <PageToolbarHost>
            <Editor id={id} />
          </PageToolbarHost>
        </LessonsProvider>
      ),
    }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  await render(<RouterProvider router={router} />)
  await page.getByText('Evening').last().click()
  await userEvent.keyboard('{End} scales')
  await i18n.changeLanguage('ru')
  await expect.element(page.getByText('Evening scales').last()).toBeVisible()
  await expect
    .poll(() => lessons.item(id)?.title, { timeout: 3000 })
    .toEqual({ en: 'Evening scales', ru: 'Evening scales' })
})

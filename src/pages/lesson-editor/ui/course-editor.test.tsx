import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import {
  catalogCourseSource,
  composeCourses,
  CoursesProvider,
  createPersonalStore,
  MOST_PERSONAL_ITEMS,
  personalCourseSource,
  personalLessonSource,
} from '@/entities/course'
import {
  catalogLessonSource,
  composeLessons,
  LessonsProvider,
  parseLesson,
} from '@/entities/lesson'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { filesContent, keepContent } from '@/shared/api/content'
import SNAPSHOT_FIXTURE from '@/shared/api/content/testing/snapshot'
import type { ContentEditingPort } from '@/shared/api/content-editing'
import { EMPTY_CONTENT_EDITING } from '@/shared/api/content-editing/testing/empty'
import { allLocalesReady } from '@/shared/i18n'
import { UpProvider } from '@/shared/lib'
import { SignedIn } from '@/shared/lib/account/testing/signed-in'
import { ContentEditingProvider } from '@/shared/lib/content-editing'
import { AskHost, PageToolbarHost } from '@piano/ui'
import '@/styles/index.css'
import { CourseEditorPage } from './CourseEditorPage'

await allLocalesReady()

const personal = createPersonalStore()
const lessons = composeLessons([
  catalogLessonSource(filesContent()),
  personalLessonSource(personal),
])
const courses = composeCourses([catalogCourseSource, personalCourseSource(personal, lessons)])

async function opened(courseId: string, answers: Partial<ContentEditingPort> = {}) {
  const root = createRootRoute({
    component: () => (
      <UpProvider findUp={() => ({ to: '/courses' })}>
        <PageToolbarHost>
          <Outlet />
          <AskHost />
        </PageToolbarHost>
      </UpProvider>
    ),
  })
  const shell = createRoute({ getParentRoute: () => root, id: 'shell' })
  const router = createRouter({
    history: createMemoryHistory({ initialEntries: [`/courses/${courseId}/edit`] }),
    routeTree: root.addChildren([
      shell.addChildren([
        createRoute({
          getParentRoute: () => shell,
          path: '/courses',
          component: () => <p>All courses</p>,
        }),
        createRoute({
          getParentRoute: () => shell,
          path: '/courses/$courseId/edit',
          component: CourseEditorPage,
        }),
      ]),
    ]),
  })
  await render(
    <SignedIn role="editor">
      <ContentEditingProvider editing={{ ...EMPTY_CONTENT_EDITING, ...answers }}>
        <SettingsStoreProvider store={createSettingsStore()}>
          <LessonsProvider repository={lessons}>
            <CoursesProvider repository={courses}>
              <RouterProvider router={router} />
            </CoursesProvider>
          </LessonsProvider>
        </SettingsStoreProvider>
      </ContentEditingProvider>
    </SignedIn>,
  )
  return router
}

it('takes no more of an own course’s name and description than it keeps', async () => {
  const id = courses.making?.create('Evening', { picture: 'book', paint: 'sky' }, 'basics')
  await opened(id ?? '')
  await expect
    .element(page.getByRole('textbox', { name: 'Title' }))
    .toHaveAttribute('maxlength', '80')
  await expect
    .element(page.getByRole('textbox', { name: 'Summary' }))
    .toHaveAttribute('maxlength', '200')
})

it('says the lessons are full when one more is added to an own course, and limits its name', async () => {
  const id = courses.making?.create('Morning', { picture: 'book', paint: 'sky' }, 'basics')
  for (let made = 0; made < MOST_PERSONAL_ITEMS; made++) lessons.making?.create(`Lesson ${made}`)
  await opened(id ?? '')
  await page.getByRole('button', { name: 'Add lesson' }).click()
  const name = page.getByRole('textbox', { name: 'Name' })
  await expect.element(name).toHaveAttribute('maxlength', '80')
  await name.fill('One more')
  await page.getByRole('button', { name: 'Create' }).click()
  await expect.element(page.getByText('Your lessons are full: delete one first.')).toBeVisible()
  personal.setState({ lessons: [] })
})

it('keeps the order another device gave the lessons when one is added here', async () => {
  const [a = '', b = '', c = '', added = ''] = ['First', 'Second', 'Third', 'Fourth'].map(
    (name) => lessons.making?.create(name) ?? '',
  )
  const id = courses.making?.create('Evening', { picture: 'book', paint: 'sky' }, 'basics') ?? ''
  const editing = courses.editing(id)
  editing?.save(id, { lessons: [a, b, c] })
  await opened(id)
  await page.getByRole('button', { name: 'Add lesson' }).click()
  await page.getByRole('button', { name: 'Fourth' }).click()
  editing?.save(id, { lessons: [c, a, b] })
  await expect.poll(() => editing?.lessonIds(id)).toEqual([c, a, b, added])
  personal.setState({ lessons: [] })
})

it('stays where the editor went while a new lesson was being made', async () => {
  let arrive = () => {}
  const arrived = new Promise<void>((resolve) => {
    arrive = resolve
  })
  const router = await opened('how-to-practise', {
    create: async () => {
      await arrived
      return { ok: true, value: undefined }
    },
  })
  await page.getByRole('button', { name: 'Add lesson' }).click()
  await page.getByRole('textbox', { name: 'Name' }).fill('Left hand')
  await page.getByRole('button', { name: 'Create' }).click()
  await router.navigate({ to: '/courses' })
  await expect.element(page.getByText('All courses')).toBeVisible()
  arrive()
  await new Promise((resolve) => setTimeout(resolve, 400))
  expect(router.state.location.pathname).toBe('/courses')
})

it('names the published lessons of a course not yet published, and offers one left out', async () => {
  const body = SNAPSHOT_FIXTURE.find(({ id }) => id === 'how-to-practise/daily-plan')?.body
  const title = parseLesson('daily-plan', body)
  if (!title.ok) throw new Error('no lesson')
  keepContent([{ kind: 'lesson', id: 'evening-course/daily-plan', version: 'later', body }])
  const { en } = title.value.title
  const words = (text: string) => ({ en: text, ru: text })
  const draft = { id: 'evening-course', title: words('Evening'), summary: words(''), lessons: [] }
  await opened('evening-course', {
    draft: async () => ({ ok: true, value: { body: draft, meta: {}, updatedAt: '' } }),
  })
  await page.getByRole('button', { name: 'Add lesson' }).click()
  await page.getByRole('button', { name: en }).click()
  await expect.element(page.getByRole('link', { name: en })).toBeVisible()
  await expect.element(page.getByText('Not published yet')).not.toBeInTheDocument()
  keepContent([])
})

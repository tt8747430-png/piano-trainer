import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router'
import { afterEach, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import {
  catalogCourseSource,
  composeCourses,
  CoursesProvider,
  createPersonalStore,
  personalCourseSource,
  personalLessonSource,
} from '@/entities/course'
import { createLibraryStore, LibraryStoreProvider } from '@/entities/library'
import {
  allJourneys,
  catalogLessonSource,
  composeLessons,
  LessonsProvider,
} from '@/entities/lesson'
import {
  catalogSongSource,
  composeSongs,
  createPiecesStore,
  PiecesStoreProvider,
  SongsProvider,
} from '@/entities/piece'
import { createProgressStore, ProgressStoreProvider } from '@/entities/progress'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { createWebAudioOutput } from '@/shared/api/audio'
import { filesContent, keepContent } from '@/shared/api/content'
import { EMPTY_CONTENT_EDITING } from '@/shared/api/content-editing/testing/empty'
import { createWebArranger } from '@/shared/api/midi'
import { pretendKeyboard } from '@/shared/api/midi/testing/port'
import { allLocalesReady } from '@/shared/i18n'
import { UpProvider } from '@/shared/lib'
import { SignedIn } from '@/shared/lib/account/testing/signed-in'
import { ContentEditingProvider } from '@/shared/lib/content-editing'
import { ServicesProvider } from '@/shared/lib/services'
import { AskHost, PageToolbarHost } from '@piano/ui'
import '@/styles/index.css'
import { CourseLessonPage } from './CourseLessonPage'
import { LessonPage } from './LessonPage'

await allLocalesReady()

afterEach(() => keepContent([]))

async function opened(at: string) {
  const personal = createPersonalStore()
  const lessons = composeLessons([
    catalogLessonSource(filesContent()),
    personalLessonSource(personal),
  ])
  const courses = composeCourses([catalogCourseSource, personalCourseSource(personal, lessons)])
  const root = createRootRoute({
    component: () => (
      <UpProvider findUp={() => ({ to: '/' })}>
        <PageToolbarHost>
          <Outlet />
          <AskHost />
        </PageToolbarHost>
      </UpProvider>
    ),
  })
  const shell = createRoute({ getParentRoute: () => root, id: 'shell' })
  const router = createRouter({
    history: createMemoryHistory({ initialEntries: [at] }),
    routeTree: root.addChildren([
      shell.addChildren([
        createRoute({
          getParentRoute: () => shell,
          path: '/lessons/$lessonId',
          component: LessonPage,
        }),
        createRoute({
          getParentRoute: () => shell,
          path: '/courses/$courseId/$lessonId',
          component: CourseLessonPage,
        }),
      ]),
    ]),
  })
  await render(
    <ServicesProvider
      services={{
        audio: createWebAudioOutput(),
        midi: pretendKeyboard().port,
        arranger: createWebArranger(),
      }}
    >
      <SignedIn>
        <ContentEditingProvider editing={EMPTY_CONTENT_EDITING}>
          <SettingsStoreProvider store={createSettingsStore()}>
            <ProgressStoreProvider store={createProgressStore()}>
              <LessonsProvider repository={lessons}>
                <CoursesProvider repository={courses}>
                  <PiecesStoreProvider store={createPiecesStore()}>
                    <SongsProvider repository={composeSongs([catalogSongSource])}>
                      <LibraryStoreProvider store={createLibraryStore()}>
                        <RouterProvider router={router} />
                      </LibraryStoreProvider>
                    </SongsProvider>
                  </PiecesStoreProvider>
                </CoursesProvider>
              </LessonsProvider>
            </ProgressStoreProvider>
          </SettingsStoreProvider>
        </ContentEditingProvider>
      </SignedIn>
    </ServicesProvider>,
  )
}

const openSettings = () => page.getByRole('button', { name: 'Settings' }).click()

it('leads from a course lesson’s settings to the course, not to its editor', async () => {
  await opened('/courses/how-to-practise/daily-plan')
  await openSettings()
  await expect
    .element(page.getByRole('dialog').getByRole('link', { name: /Course/ }))
    .toHaveAttribute('href', '/courses/how-to-practise')
})

it('gives a learner no Edit on a lesson of the app that stands in no level, and still its settings', async () => {
  const [level] = allJourneys()
  if (!level) throw new Error('no level')
  const chapters = level.chapters.map((chapter) => ({
    ...chapter,
    steps: chapter.steps.filter((step) => step.kind !== 'lesson'),
  }))
  keepContent([{ kind: 'journey', id: level.id, version: 'later', body: { ...level, chapters } }])
  await opened('/lessons/first-sounds')
  await openSettings()
  await expect.element(page.getByRole('dialog').getByText('Share link')).toBeVisible()
  expect(page.getByRole('button', { name: 'Edit' }).elements()).toHaveLength(0)
})

it('asks a lesson’s questions afresh once its progress is reset', async () => {
  const question = {
    kind: 'question',
    ask: { en: 'Play C.', ru: 'Сыграйте до.' },
    answer: { notes: ['C'] },
  } as const
  const body = {
    id: 'first-sounds',
    title: { en: 'First sounds', ru: 'Первые звуки' },
    summary: { en: 'One note.', ru: 'Одна нота.' },
    sections: [{ heading: { en: 'Try it', ru: 'Попробуйте' }, blocks: [question] }],
  }
  keepContent([{ kind: 'lesson', id: 'first-sounds', version: 'later', body }])
  await opened('/lessons/first-sounds')
  await page.getByRole('button', { name: 'Show answer' }).click()
  await expect.element(page.getByText('The answer is on the keys')).toBeVisible()
  await openSettings()
  await page
    .getByRole('dialog')
    .getByRole('button', { name: /Reset progress/ })
    .click()
  await expect.element(page.getByText('Show answer')).toBeInTheDocument()
})

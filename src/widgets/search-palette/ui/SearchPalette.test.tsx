import {
  createMemoryHistory,
  createRootRouteWithContext,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import axe from 'axe-core'
import { describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createLibraryStore, LibraryStoreProvider } from '@/entities/library'
import {
  catalogCourseSource,
  composeCourses,
  CoursesProvider,
  createPersonalStore,
  personalCourseSource,
  personalLessonSource,
} from '@/entities/course'
import { catalogLessonSource, composeLessons, LessonsProvider } from '@/entities/lesson'
import { filesContent } from '@/shared/api/content'
import {
  catalogPatternSource,
  composePatterns,
  createPersonalPatternsStore,
  PatternsProvider,
  PatternsStateProvider,
  personalPatternSource,
} from '@/entities/pattern'
import {
  catalogSongSource,
  composeSongs,
  createPiecesStore,
  personalSongSource,
  PiecesStoreProvider,
  SongsProvider,
} from '@/entities/piece'
import {
  createPracticeLibraryStore,
  PracticeLibraryStoreProvider,
  personalProgressionSource,
} from '@/entities/practice-library'
import { createProgressStore, ProgressStoreProvider } from '@/entities/progress'
import {
  catalogProgressionSource,
  composeProgressions,
  ProgressionsProvider,
} from '@/entities/progression-library'
import { markLearned } from '@/features/progress'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { createViewsStore, selectRecentSearches, type ViewsStore } from '@/entities/views'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { pretendKeyboard } from '@/shared/api/midi/testing/port'
import { allLocalesReady } from '@/shared/i18n'
import { ServicesProvider } from '@/shared/lib/services'
import { midi } from '@piano/music'
import { SignedOut } from '@/shared/lib/account/testing/signed-out'
import '@/styles/index.css'
import { SearchPalette } from './SearchPalette'

await allLocalesReady()

async function shownInItsOwnRouter(onClose = () => {}, progress = createProgressStore()) {
  const views = createViewsStore()
  const pieces = createPiecesStore()
  const songs = composeSongs([catalogSongSource, personalSongSource(pieces)])
  const root = createRootRouteWithContext<{ views: ViewsStore }>()({
    component: () => <SearchPalette initial="" onClose={onClose} />,
  })
  const router = createRouter({
    routeTree: root,
    history: createMemoryHistory({ initialEntries: ['/'] }),
    context: { views },
  })
  const keyboard = pretendKeyboard()
  await render(
    <ServicesProvider
      services={{
        audio: createWebAudioOutput(),
        midi: keyboard.port,
        arranger: createWebArranger(),
      }}
    >
      <SignedOut>
        <SettingsStoreProvider store={createSettingsStore()}>
          <ProgressStoreProvider store={progress}>
            <PatternsStateProvider store={personalPatterns}>
              <PatternsProvider repository={patterns}>
                <PracticeLibraryStoreProvider store={practiceLibrary}>
                  <ProgressionsProvider repository={progressions}>
                    <LessonsProvider repository={lessons}>
                      <CoursesProvider repository={courses}>
                        <PiecesStoreProvider store={pieces}>
                          <SongsProvider repository={songs}>
                            <LibraryStoreProvider store={createLibraryStore()}>
                              <RouterProvider router={router} />
                            </LibraryStoreProvider>
                          </SongsProvider>
                        </PiecesStoreProvider>
                      </CoursesProvider>
                    </LessonsProvider>
                  </ProgressionsProvider>
                </PracticeLibraryStoreProvider>
              </PatternsProvider>
            </PatternsStateProvider>
          </ProgressStoreProvider>
        </SettingsStoreProvider>
      </SignedOut>
    </ServicesProvider>,
  )
  const field = page.getByRole('combobox')
  await expect.element(field).toHaveFocus()
  return { router, views, field, keyboard }
}

const personal = createPersonalStore()
const lessons = composeLessons([
  catalogLessonSource(filesContent()),
  personalLessonSource(personal),
])
const courses = composeCourses([catalogCourseSource, personalCourseSource(personal, lessons)])
const personalPatterns = createPersonalPatternsStore()
const patterns = composePatterns([catalogPatternSource, personalPatternSource(personalPatterns)])
const practiceLibrary = createPracticeLibraryStore()
const progressions = composeProgressions([
  catalogProgressionSource,
  personalProgressionSource(practiceLibrary),
])

describe('the search palette', () => {
  it('goes on in the learner’s own course at its next lesson, inside that course', async () => {
    const course = courses.making?.create('Evening', { picture: 'book', paint: 'sky' }, 'basics')
    const made = ['Left hand alone', 'Hands together'].map((name) => lessons.making?.create(name))
    const ids = made.flatMap((id) => id ?? [])
    const [first, next] = ids
    if (!course || !first || !next) throw new Error('nothing was made')
    courses.editing(course)?.save(course, { lessons: ids })
    const progress = createProgressStore()
    markLearned(progress, `lesson:${first}`, new Date())
    const { router } = await shownInItsOwnRouter(undefined, progress)
    await page.getByRole('option', { name: /Hands together/ }).click()
    await expect.poll(() => router.state.location.pathname).toBe(`/lessons/${next}`)
    expect(router.state.location.search).toEqual({ course })
    courses.editing(course)?.remove(course)
  })

  it('writes the chords played on the keyboard after one another', async () => {
    const { field, keyboard } = await shownInItsOwnRouter()
    for (const chord of [
      [55, 59, 62],
      [52, 55, 59],
    ]) {
      for (const key of chord) keyboard.press(midi(key))
      for (const key of chord) keyboard.lift(midi(key))
    }
    await expect.element(field).toHaveValue('G Em')
  })

  it('is a named combobox whose Escape closes the palette', async () => {
    const onClose = vi.fn()
    const { field } = await shownInItsOwnRouter(onClose)
    await expect.element(field).toHaveAccessibleName('Search everything')
    await expect.element(field).toHaveAttribute('aria-expanded', 'true')
    await expect
      .element(page.getByRole('listbox', { name: 'Search everything' }))
      .toBeInTheDocument()
    await userEvent.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('finds as you type, opens the highlighted result on Enter, and remembers the search', async () => {
    const onClose = vi.fn()
    const { router, views, field } = await shownInItsOwnRouter(onClose)
    await userEvent.keyboard('metronome')
    const highlightedNow = () =>
      document.getElementById(field.element().getAttribute('aria-activedescendant') ?? '')
        ?.textContent
    await expect.poll(highlightedNow).toMatch(/Metronome/)
    await userEvent.keyboard('{Enter}')
    expect(onClose).toHaveBeenCalledOnce()
    await expect.poll(() => router.state.location.pathname).toBe('/practice/metronome')
    expect(selectRecentSearches(views.getState())).toEqual(['metronome'])
  })

  it.each(['build a scale', 'streak', 'metronome'])(
    'shows a picture beside every result for “%s”',
    async (query) => {
      const { field } = await shownInItsOwnRouter()
      await userEvent.fill(field, query)
      const bare = () => {
        const options = page.getByRole('option').elements()
        return options.length === 0
          ? null
          : options
              .filter((option) => !option.firstElementChild?.querySelector('svg'))
              .map((option) => option.textContent)
      }
      await expect.poll(bare).toEqual([])
    },
  )

  it.each([
    ['dark', 'Theme'],
    ['тёмная', 'Theme'],
    ['perfect fifth', 'Perfect fifth'],
    ['metronme', 'Metronome'],
    ['D minor', 'D natural minor'],
  ])('finds by “%s” what is called %s', async (query, title) => {
    const { field } = await shownInItsOwnRouter()
    await field.fill(query)
    await expect
      .element(page.getByRole('option').getByText(title, { exact: true }))
      .toBeInTheDocument()
  })

  it.each([
    ['settings', /^Appearance/],
    ['настройки', /^Appearance/],
    ['Cmaj7', /^Major 7th\s+Cmaj7$/],
    ['Dmaj7', /^Major 7th\s+Dmaj7$/],
    ['F#m7b5', /^Half-diminished 7th\s+F♯m7♭5$/],
  ])('finds %s, named as it is everywhere else', async (query, name) => {
    await shownInItsOwnRouter()
    await userEvent.fill(page.getByRole('combobox'), query)
    await expect.element(page.getByRole('option', { name }).first()).toBeVisible()
  })

  it('highlights the result under the pointer', async () => {
    const { field } = await shownInItsOwnRouter()
    await userEvent.keyboard('c')
    const second = page.getByRole('option').nth(1)
    await second.hover()
    await expect
      .poll(() => field.element().getAttribute('aria-activedescendant') === second.element().id)
      .toBe(true)
  })

  it('says when nothing is found, and clears the search', async () => {
    const { field } = await shownInItsOwnRouter()
    await userEvent.keyboard('zzzzqx')
    await expect.element(page.getByRole('option')).not.toBeInTheDocument()
    await page.getByRole('button', { name: 'Clear search' }).first().click()
    await expect.element(field).toHaveValue('')
    await expect.element(field).toHaveFocus()
  })

  it('offers Explore for what it does not find', async () => {
    const onClose = vi.fn()
    const { router, field } = await shownInItsOwnRouter(onClose)
    await field.fill('waltz')
    await page.getByRole('button', { name: 'Search Explore for “waltz”' }).click()
    expect(onClose).toHaveBeenCalledOnce()
    await expect.poll(() => router.state.location.href).toBe('/songs?view=explore&q=waltz')
  })

  it('passes axe', async () => {
    await shownInItsOwnRouter()
    await userEvent.keyboard('c')
    const { violations } = await axe.run(
      { include: [document.body], exclude: [['[data-base-ui-focus-guard]']] },
      {
        rules: {
          region: { enabled: false },
          'landmark-one-main': { enabled: false },
          'page-has-heading-one': { enabled: false },
        },
      },
    )
    expect(
      violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`),
    ).toEqual([])
  })
})

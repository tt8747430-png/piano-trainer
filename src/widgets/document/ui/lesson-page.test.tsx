import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { afterEach, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { blankLesson, type Lesson, type LessonBlock } from '@/entities/lesson'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { allLocalesReady } from '@/shared/i18n'
import { ServicesProvider } from '@/shared/lib/services'
import { PageToolbarHost } from '@piano/ui'
import { ShortcutsProvider } from '@piano/ui/lib'
import '@/styles/index.css'
import { LessonView } from './LessonView'

await allLocalesReady()

const { innerWidth, innerHeight } = window
afterEach(async () => {
  window.scrollTo(0, 0)
  await page.viewport(innerWidth, innerHeight)
})

const words = (en: string) => ({ en, ru: en })
const sectionOf = (heading: string, ...blocks: LessonBlock[]) => ({
  heading: words(heading),
  blocks,
})

async function read(sections: Lesson['sections'], at = '/') {
  const lesson = { ...blankLesson('read'), sections }
  const up = { link: <a href="#course" />, label: 'Course', title: 'Course' }
  const onward = {
    link: <a href="#next" />,
    label: 'Next lesson',
    ahead: true,
    ready: false,
    onGo: () => {},
  }
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => (
        <PageToolbarHost>
          <main>
            <LessonView lesson={lesson} sectionsRead={[]} up={up} onward={onward} />
            <div style={{ height: '100dvh' }} />
          </main>
        </PageToolbarHost>
      ),
    }),
    history: createMemoryHistory({ initialEntries: [at] }),
  })
  return render(
    <ShortcutsProvider>
      <ServicesProvider
        services={{ audio: createWebAudioOutput(), midi: null, arranger: createWebArranger() }}
      >
        <SettingsStoreProvider store={createSettingsStore()}>
          <RouterProvider router={router} />
        </SettingsStoreProvider>
      </ServicesProvider>
    </ShortcutsProvider>,
  )
}

const chordHeard: LessonBlock = { kind: 'chords', symbols: ['C'], listen: true }
const long: LessonBlock = {
  kind: 'bullets',
  bullets: Array.from({ length: 40 }, (_, n) => words(`Line ${n + 1}`)),
}

const firstHeard = () => page.getByRole('region', { name: 'Listen first' })

it('keeps the focus at the example when its notes are shown', async () => {
  await read([sectionOf('Listen', chordHeard)])
  await firstHeard().getByRole('button', { name: 'Play' }).click()
  await firstHeard().getByRole('button', { name: 'Show notes' }).click()
  await expect.poll(() => firstHeard().elements().length).toBe(0)
  await expect.element(page.getByRole('button', { name: 'Play', exact: true })).toHaveFocus()
})

it('leaves out a pattern over a song the app no longer has, and keeps the rest', async () => {
  await read([
    sectionOf(
      'Patterns',
      { kind: 'pattern', pattern: 'r2', piece: 'no-such-song' },
      { kind: 'text', text: words('Play it slowly.') },
    ),
  ])
  await expect.element(page.getByText('Play it slowly.')).toBeVisible()
})

it('scrolls a wide table with the arrow keys, and stays at it', async () => {
  await page.viewport(390, 844)
  const cells = Array.from({ length: 12 }, (_, n) => words(`Pentatonic${n}`))
  await read([
    sectionOf('Scales', { kind: 'table', rows: [cells, cells] }),
    sectionOf('Next', long),
  ])
  const scroller = page.getByRole('table').element().parentElement
  scroller?.focus()
  expect(document.activeElement).toBe(scroller)
  await userEvent.keyboard('{ArrowRight}')
  await expect.poll(() => scroller?.scrollLeft).toBeGreaterThan(0)
  expect(window.scrollY).toBe(0)
})

it('says which section is being read, not which was opened last', async () => {
  await read([sectionOf('One', long), sectionOf('Two', long)], '/#section-1')
  page.getByRole('heading', { name: 'Two' }).element().scrollIntoView({ block: 'start' })
  await page.getByRole('button', { name: /Section 2 of 2/ }).click()
  await expect.element(page.getByRole('link', { name: 'Two' })).toHaveAttribute('aria-current')
  await expect.element(page.getByRole('link', { name: 'One' })).not.toHaveAttribute('aria-current')
})

import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { afterEach, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { blankLesson } from '@/entities/lesson'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { pretendKeyboard } from '@/shared/api/midi/testing/port'
import { allLocalesReady } from '@/shared/i18n'
import { ServicesProvider } from '@/shared/lib/services'
import { PageToolbarHost } from '@piano/ui'
import '@/styles/index.css'
import { LessonView } from './LessonView'

await allLocalesReady()

const nothing = () => undefined
const lesson = {
  ...blankLesson('reading'),
  sections: [{ heading: { en: 'Try it', ru: 'Попробуйте' }, blocks: [] }],
}

function Reading() {
  return (
    <PageToolbarHost>
      <main>
        <LessonView
          lesson={lesson}
          sectionsRead={[]}
          up={{ link: <a href="#course" />, label: 'Course', title: 'Course' }}
          onward={{
            link: <a href="#next" />,
            label: 'Next lesson',
            ahead: true,
            ready: false,
            onGo: nothing,
          }}
          head={
            <>
              <div style={{ height: '150dvh' }} />
              <a href="#notes">Reading notes</a>
              <div style={{ height: '100dvh' }} />
            </>
          }
        />
      </main>
    </PageToolbarHost>
  )
}

afterEach(() => window.scrollTo(0, 0))

it('keeps a focused link clear of the lesson’s bar', async () => {
  const router = createRouter({
    routeTree: createRootRoute({ component: Reading }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  await render(
    <ServicesProvider
      services={{
        audio: createWebAudioOutput(),
        midi: pretendKeyboard().port,
        arranger: createWebArranger(),
      }}
    >
      <SettingsStoreProvider store={createSettingsStore()}>
        <RouterProvider router={router} />
      </SettingsStoreProvider>
    </ServicesProvider>,
  )
  const bar = page.getByRole('toolbar')
  await expect.element(bar).toBeVisible()
  await userEvent.tab()
  const link = page.getByRole('link', { name: 'Reading notes' }).element()
  expect(document.activeElement).toBe(link)
  link.scrollIntoView({ block: 'end' })
  expect(link.getBoundingClientRect().bottom).toBeLessThanOrEqual(
    bar.element().getBoundingClientRect().top,
  )
})

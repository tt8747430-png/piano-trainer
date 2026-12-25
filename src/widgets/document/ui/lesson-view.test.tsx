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
import { allLocalesReady } from '@/shared/i18n'
import { FloatingHost } from '@/shared/ui'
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
    <FloatingHost screen="lesson">
      <main>
        <LessonView
          lesson={lesson}
          up={{ link: <a href="#course" />, label: 'Course', title: 'Course' }}
          onward={{ link: <a href="#next" />, label: 'Next lesson', ahead: true, onGo: nothing }}
          head={
            <>
              <div style={{ height: '150dvh' }} />
              <a href="#notes">Reading notes</a>
              <div style={{ height: '100dvh' }} />
            </>
          }
        />
      </main>
    </FloatingHost>
  )
}

afterEach(() => window.scrollTo(0, 0))

it('keeps a focused link clear of the lesson’s bar', async () => {
  const router = createRouter({
    routeTree: createRootRoute({ component: Reading }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  await render(<RouterProvider router={router} />)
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

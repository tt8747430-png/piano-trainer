import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { useState } from 'react'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { catalogCourseSource, composeCourses, CoursesProvider } from '@/entities/course'
import { catalogLessonSource, composeLessons, LessonsProvider } from '@/entities/lesson'
import { filesContent } from '@/shared/api/content'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { NewLearnItemSheet, type LearnItemKind } from './NewLearnItemSheet'

await allLocalesReady()

const courses = composeCourses([catalogCourseSource])
const lessons = composeLessons([catalogLessonSource(filesContent())])

function Learn() {
  const [making, setMaking] = useState<LearnItemKind | null>('course')
  return (
    <CoursesProvider repository={courses}>
      <LessonsProvider repository={lessons}>
        <NewLearnItemSheet kind={making} onClose={() => setMaking(null)} />
      </LessonsProvider>
    </CoursesProvider>
  )
}

it('stays a new course while it closes', async () => {
  const router = createRouter({
    routeTree: createRootRoute({ component: Learn }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  await render(<RouterProvider router={router} />)
  const sheet = page.getByRole('dialog')
  await expect.element(sheet).toBeVisible()
  const drawn = sheet.element()
  const titles: boolean[] = []
  const watching = new MutationObserver(() => {
    if (drawn.isConnected) titles.push(drawn.textContent.includes('New course'))
  })
  watching.observe(document.body, { attributes: true, childList: true, subtree: true })
  await page.getByRole('button', { name: 'Cancel' }).click()
  await expect.element(sheet).not.toBeInTheDocument()
  watching.disconnect()
  expect(titles).not.toContain(false)
})

import type { ReactNode } from 'react'
import { expect, it, vi } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import type { ContentEditingPort } from '@/shared/api/content-editing'
import { EMPTY_CONTENT_EDITING } from '@/shared/api/content-editing/testing/empty'
import { ContentEditingProvider } from '@/shared/lib/content-editing'
import { useCourseOrderDraft } from './use-course-order-draft'

it.each([
  ['in both languages', { en: 'Short.', ru: 'Коротко.' }, true],
  ['in one language only', { en: 'Short.', ru: '' }, false],
])('publishes the course order with its About %s: %#', async (_, text, published) => {
  const publish = vi.fn<ContentEditingPort['publish']>(EMPTY_CONTENT_EDITING.publish)
  const editing = { ...EMPTY_CONTENT_EDITING, publish }
  const { result, act } = await renderHook(() => useCourseOrderDraft(), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <ContentEditingProvider editing={editing}>{children}</ContentEditingProvider>
    ),
  })
  await expect.poll(() => result.current.load.state).toBe('ready')
  const heading = { en: 'Courses', ru: 'Курсы' }
  const about = [{ heading, blocks: [{ kind: 'text' as const, text }] }]
  await act(() => result.current.save({ courses: [], about }))
  await act(() => result.current.publish())
  expect(publish).toHaveBeenCalledTimes(published ? 1 : 0)
})

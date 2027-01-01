import { expect, it } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import type { ContentEditingPort } from '@/shared/api/content-editing'
import { EMPTY_CONTENT_EDITING } from '@/shared/api/content-editing/testing/empty'
import { ContentEditingProvider } from '@/shared/lib/content-editing'
import { useUnpublishedLessons } from './use-unpublished-lessons'

const named = { en: 'The thumb', ru: 'Первый палец' }
const draft = { kind: 'lesson', updatedAt: '2027-01-01', published: false } as const

const lessonsFrom = (drafts: ContentEditingPort['drafts']) =>
  renderHook(() => useUnpublishedLessons('en', 'scales'), {
    wrapper: ({ children }) => (
      <ContentEditingProvider editing={{ ...EMPTY_CONTENT_EDITING, drafts }}>
        {children}
      </ContentEditingProvider>
    ),
  })

it('calls a lesson that is not published yet by the title of its draft in this course', async () => {
  const { result } = await lessonsFrom(() =>
    Promise.resolve({
      ok: true,
      value: [
        { ...draft, id: 'chords/thumb', title: { en: 'Another', ru: 'Другой' } },
        { ...draft, id: 'scales/thumb', title: named },
        { ...draft, id: 'scales/arm', title: { en: '', ru: 'Рука' } },
      ],
    }),
  )
  await expect.poll(() => result.current.nameOf('thumb')).toBe('The thumb')
  expect(result.current.nameOf('arm')).toBe('Рука')
  expect(result.current.nameOf('gone')).toBe('gone')
})

it('falls back to the address when the drafts cannot be read', async () => {
  const { result } = await lessonsFrom(() => Promise.resolve({ ok: false, reason: 'offline' }))
  await expect.poll(() => result.current.nameOf('thumb')).toBe('thumb')
})

it('lists the lessons of this course that are not published', async () => {
  const { result } = await lessonsFrom(() =>
    Promise.resolve({
      ok: true,
      value: [
        { ...draft, id: 'chords/thumb', title: named },
        { ...draft, id: 'scales/thumb', title: named },
        { ...draft, id: 'scales/arm', title: named, published: true },
        { ...draft, id: 'triads', title: named },
      ],
    }),
  )
  await expect.poll(() => result.current.ids).toStrictEqual(['thumb'])
})

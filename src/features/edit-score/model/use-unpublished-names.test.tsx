import { expect, it } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import type { ContentEditingPort } from '@/shared/api/content-editing'
import { EMPTY_CONTENT_EDITING } from '@/shared/api/content-editing/testing/empty'
import { ContentEditingProvider } from '@/shared/lib/content-editing'
import { useUnpublishedNames } from './use-unpublished-names'

const named = { en: 'The thumb', ru: 'Первый палец' }
const draft = { kind: 'lesson', updatedAt: '2027-01-01', published: false } as const

const namesFrom = (drafts: ContentEditingPort['drafts']) =>
  renderHook(() => useUnpublishedNames('en', 'scales'), {
    wrapper: ({ children }) => (
      <ContentEditingProvider editing={{ ...EMPTY_CONTENT_EDITING, drafts }}>
        {children}
      </ContentEditingProvider>
    ),
  })

it('calls a lesson that is not published yet by the title of its draft in this course', async () => {
  const { result } = await namesFrom(() =>
    Promise.resolve({
      ok: true,
      value: [
        { ...draft, id: 'chords/thumb', title: { en: 'Another', ru: 'Другой' } },
        { ...draft, id: 'scales/thumb', title: named },
        { ...draft, id: 'scales/arm', title: { en: '', ru: 'Рука' } },
      ],
    }),
  )
  await expect.poll(() => result.current('thumb')).toBe('The thumb')
  expect(result.current('arm')).toBe('Рука')
  expect(result.current('gone')).toBe('gone')
})

it('falls back to the address when the drafts cannot be read', async () => {
  const { result } = await namesFrom(() => Promise.resolve({ ok: false, reason: 'offline' }))
  await expect.poll(() => result.current('thumb')).toBe('thumb')
})

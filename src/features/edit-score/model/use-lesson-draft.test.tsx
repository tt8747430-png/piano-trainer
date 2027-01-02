import type { ReactNode } from 'react'
import { expect, it } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import { blankLesson, type Lesson, type LessonBlock } from '@/entities/lesson'
import { EMPTY_CONTENT_EDITING } from '@/shared/api/content-editing/testing/empty'
import { ContentEditingProvider } from '@/shared/lib/content-editing'
import { useLessonDraft } from './use-lesson-draft'

const wrapper = ({ children }: { children: ReactNode }) => (
  <ContentEditingProvider editing={EMPTY_CONTENT_EDITING}>{children}</ContentEditingProvider>
)

const both = { en: 'Triads', ru: 'Трезвучия' }
const half = { en: 'Triads', ru: '' }
const blank = { en: '', ru: '' }

const table = (...row: readonly (typeof both)[]): LessonBlock => ({ kind: 'table', rows: [row] })

const versions = (label: typeof both): LessonBlock => ({
  kind: 'variants',
  variants: [
    { label, caption: both, example: { kind: 'chords', symbols: ['C'] } },
    { label: both, caption: both, example: { kind: 'chords', symbols: ['F'] } },
  ],
})

it.each<[string, LessonBlock, object]>([
  ['publishes a table with an empty cell', table(both, blank), { ok: true }],
  ['keeps back a cell in one language', table(both, half), { ok: false, reason: 'unreadable' }],
  ['publishes versions', versions(both), { ok: true }],
  ['keeps back a name in one language', versions(half), { ok: false, reason: 'unreadable' }],
])('%s', async (_, block, outcome) => {
  const lesson: Lesson = {
    ...blankLesson('x'),
    title: both,
    summary: both,
    sections: [{ heading: both, blocks: [block] }],
  }
  const { result, act } = await renderHook(() => useLessonDraft(lesson, 'x'), { wrapper })
  await expect.poll(() => result.current.load.state).toBe('ready')
  const outcomes: unknown[] = []
  await act(async () => void outcomes.push(await result.current.publish()))
  expect(outcomes[0]).toMatchObject(outcome)
})

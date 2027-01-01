import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import '@/styles/index.css'
import { elementsIn } from './lib'
import { LessonPath, LessonPathStep } from './LessonRow'

it('colours the whole line between two lessons by the first of them', async () => {
  await render(
    <LessonPath>
      <LessonPathStep passed>One</LessonPathStep>
      <LessonPathStep passed={false}>Two</LessonPathStep>
      <LessonPathStep passed>Three</LessonPathStep>
    </LessonPath>,
  )
  const halves = elementsIn(document, 'li', HTMLElement).map((step) =>
    [':before', ':after'].map((half) => {
      const { display, backgroundColor } = getComputedStyle(step, half)
      return display === 'none' ? null : backgroundColor
    }),
  )
  const [[start, leaves] = [], [arrives, goes] = [], [comes, end] = []] = halves
  expect([start, end]).toEqual([null, null])
  expect(arrives).toBe(leaves)
  expect(comes).toBe(goes)
  expect(goes).not.toBe(leaves)
})

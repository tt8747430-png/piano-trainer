import { expect, it } from 'vitest'
import { sectionStep } from './section-step'

it.each([
  { at: 'above the first section', tops: [300, 700, 1200], after: 0, before: null },
  { at: 'the start of a section', tops: [-400, 0, 500], after: 2, before: 0 },
  { at: 'the middle of a section', tops: [-600, -200, 300], after: 2, before: 1 },
  {
    at: 'the foot, where the last cannot reach the top',
    tops: [-900, -200, 250],
    after: 2,
    before: 1,
  },
  { at: 'inside the last section', tops: [-900, -500, -100], after: null, before: 2 },
])('steps from $at', ({ tops, after, before }) => {
  expect(sectionStep(tops, 1)).toBe(after)
  expect(sectionStep(tops, -1)).toBe(before)
})

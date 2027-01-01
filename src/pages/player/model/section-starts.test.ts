import { expect, it } from 'vitest'
import { sectionStarts, startAfter, startBefore } from './section-starts'

const bars = [0, 0, 1, 1, 2, 3, 3].map((section) => ({ section }))
const starts = sectionStarts(bars, ['Verse 1', 'Chorus', 'Chorus', ''])

it('names a section once, at its first bar', () => {
  expect(starts).toEqual([
    { bar: 0, name: 'Verse 1' },
    { bar: 2, name: 'Chorus' },
  ])
})

it.each([
  [0, undefined, 2],
  [1, 0, 2],
  [2, 0, undefined],
  [6, 2, undefined],
])('from bar %i goes back to %s and on to %s', (bar, before, after) => {
  expect([startBefore(starts, bar)?.bar, startAfter(starts, bar)?.bar]).toEqual([before, after])
})

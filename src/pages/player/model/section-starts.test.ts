import { expect, it } from 'vitest'
import { phraseStarts, sectionStarts, startAfter, startBefore } from './section-starts'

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

it.each([
  ['every four bars from each section on', 14, [0, 6], false, [0, 4, 6, 10]],
  ['after an upbeat, from the first whole bar', 9, [0], true, [0, 5]],
  ['no phrase of one bar at the end', 9, [0], false, [0, 4]],
  ['a song without sections', 8, [], false, [0, 4]],
])('phrases begin: %s', (_, count, sections, pickup, begun) => {
  expect(
    phraseStarts(
      count,
      sections.map((bar) => ({ bar, name: 'Verse' })),
      pickup,
    ),
  ).toEqual(begun)
})

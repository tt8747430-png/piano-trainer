import { expect, it } from 'vitest'
import { mergeSheetTexts } from './merge-sheets'

const BASE = 'C 4/4; verse: C | G; chorus: F | C'

it.each([
  [
    'another key and another bar',
    'D 4/4; verse: C | G; chorus: F | C',
    'C 4/4; verse: C | Am; chorus: F | C',
    'D 4/4; verse: C | Am; chorus: F | C',
  ],
  [
    'two bars of one section',
    'C 4/4; verse: Em | G; chorus: F | C',
    'C 4/4; verse: C | D; chorus: F | C',
    'C 4/4; verse: Em | D; chorus: F | C',
  ],
  [
    'the same bar: this device wins',
    'C 4/4; verse: C | E7; chorus: F | C',
    'C 4/4; verse: C | D; chorus: F | C',
    'C 4/4; verse: C | E7; chorus: F | C',
  ],
  [
    'repeats here and an added bar there',
    'C 4/4; verse x2: C | G; chorus: F | C',
    'C 4/4; verse: C | G | C; chorus: F | C',
    'C 4/4; verse x2: C | G | C; chorus: F | C',
  ],
  [
    'a section added there',
    'C 4/4; verse: C | G; chorus: F | C',
    'C 4/4; verse: C | G; chorus: F | C; bridge: Am',
    'C 4/4; verse: C | G; chorus: F | C; bridge: Am',
  ],
  [
    'a section added here',
    'C 4/4; verse: C | G; chorus: F | C; bridge: Am',
    'C 4/4; verse: C | D; chorus: F | C',
    'C 4/4; verse: C | G; chorus: F | C; bridge: Am',
  ],
  [
    'another metre here and a changed bar there',
    'C 3/4; verse: C | G; chorus: F | C',
    'C 4/4; verse: C | Am; chorus: F | C',
    'C 3/4; verse: C | Am; chorus: F | C',
  ],
  [
    'another metre there and an added bar here',
    'C 4/4; verse: C | G | D; chorus: F | C',
    'C 3/4; verse: C | G; chorus: F | C',
    'C 3/4; verse: C | G | D; chorus: F | C',
  ],
])('merges %s', (_, mine, theirs, merged) => {
  expect(mergeSheetTexts(BASE, mine, theirs)).toBe(merged)
})

it.each([
  ['the other device’s text where this one cannot be read', BASE, 'nothing', BASE, BASE],
  [
    'this device’s changes where the common text cannot be read',
    'nothing',
    'C 4/4; verse: C',
    'C 4/4; verse: G',
    'C 4/4; verse: G',
  ],
])('takes %s', (_, base, mine, theirs, merged) => {
  expect(mergeSheetTexts(base, mine, theirs)).toBe(merged)
})

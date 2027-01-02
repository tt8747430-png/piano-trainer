import { expect, it } from 'vitest'
import { textToSheet, type ChordSheet } from '@piano/music/arrangement'
import { sectionNow } from './section-moves'

function sheetNamed(sections: string): ChordSheet {
  const read = textToSheet(`C 4/4; ${sections}`)
  if (!read) throw new Error(`not a chord sheet: ${sections}`)
  return read
}

const A = 'verse: C | G'
const B = 'chorus: F'
const C = 'bridge: Am'

it.each<[string, string, string, readonly (number | null)[]]>([
  ['the first is deleted', `${A}; ${B}; ${C}`, `${B}; ${C}`, [null, 0, 1]],
  ['the last is deleted', `${A}; ${B}; ${C}`, `${A}; ${B}`, [0, 1, null]],
  ['one is duplicated', `${A}; ${B}; ${C}`, `${A}; ${A}; ${B}; ${C}`, [0, 2, 3]],
  ['the first is moved last', `${A}; ${B}; ${C}`, `${B}; ${C}; ${A}`, [2, 0, 1]],
  ['one of two alike is deleted', `${A}; ${A}; ${B}`, `${A}; ${B}`, [0, 0, 1]],
  ['a chord is changed', `${A}; ${B}; ${C}`, `${A}; chorus: Dm; ${C}`, [0, 1, 2]],
  [
    'the first of two alike is changed',
    'verse: C; verse: C; chorus: F',
    'verse: C | G; verse: C; chorus: F',
    [0, 1, 2],
  ],
  [
    'the second of two alike is changed',
    'verse: C; verse: C; chorus: F',
    'verse: C; verse: C | G; chorus: F',
    [0, 1, 2],
  ],
  [
    'the first is changed to be like the last',
    'verse: C; chorus: F; verse: G',
    'verse: G; chorus: F; verse: G',
    [0, 1, 2],
  ],
  ['a chord moves between two', `${A}; ${B}`, `verse: C; chorus: F | G`, [0, 1]],
  ['a deletion is undone', `${B}; ${C}`, `${A}; ${B}; ${C}`, [1, 2]],
])('follows every section when %s', (_, before, after, places) => {
  const was = sheetNamed(before)
  const now = sheetNamed(after)
  expect(was.sections.map((_section, index) => sectionNow(was, now, index))).toEqual(places)
})

import { expect, it } from 'vitest'
import { ARTICULATIONS } from '@piano/music'
import { readMarks, writeMarks } from './note-marks'

it.each(ARTICULATIONS)('reads back the %s it writes, alone and before another sign', (each) => {
  const alone = { articulations: [each] }
  const beside = { ...alone, dynamic: 'p' as const }
  expect(readMarks(writeMarks(alone))).toEqual(alone)
  expect(readMarks(writeMarks(beside))).toEqual(beside)
})

it.each([
  { x: 0, y: 1.25 },
  { x: -0.5, y: -6.75 },
  { x: 12, y: -3 },
])('reads back a sign moved by $x and $y half spaces', (at) => {
  const moved = { dynamic: 'p' as const, offset: { dynamic: at } }
  expect(readMarks(writeMarks(moved))).toEqual(moved)
})

it.each(['off:dynamic=0;1.3', 'off:dynamic=0;1.', 'off:dynamic=0;.25'])(
  'refuses %s, which is no quarter step',
  (text) => expect(readMarks(text)).toBeNull(),
)

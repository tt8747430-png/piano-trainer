import { expect, it } from 'vitest'
import { ARTICULATIONS } from '@piano/music'
import { readMarks, writeMarks } from './note-marks'

it.each(ARTICULATIONS)('reads back the %s it writes, alone and before another sign', (each) => {
  const alone = { articulations: [each] }
  const beside = { ...alone, dynamic: 'p' as const }
  expect(readMarks(writeMarks(alone))).toEqual(alone)
  expect(readMarks(writeMarks(beside))).toEqual(beside)
})

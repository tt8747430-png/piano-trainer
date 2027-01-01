import { expect, it } from 'vitest'
import {
  C_MAJOR,
  buildChord,
  midi,
  noteFromParam,
  printedSymbol,
  writtenSymbol,
} from '@piano/music'
import { partsFromParams } from '@/shared/lib'
import { playedStep } from './played-step'

it.each([
  ['in root position', [60, 64, 67], 'C', 0],
  ['in an inversion, keys in any order', [72, 64, 67], 'C', 1],
  ['with its seventh', [55, 59, 62, 65], 'G7', 0],
])('a chord played %s is the next chord', (_, keys, symbol, inversion) => {
  const step = playedStep(
    keys.map((key) => midi(key)),
    C_MAJOR,
  )
  expect(step?.inversion).toBe(inversion)
  expect(
    step &&
      printedSymbol(writtenSymbol(buildChord(noteFromParam(step.root), partsFromParams(step)))),
  ).toBe(symbol)
})

it('two keys are no chord', () => {
  expect(playedStep([midi(60), midi(67)], C_MAJOR)).toBeUndefined()
})

import { expect, it } from 'vitest'
import { diagramKeys } from './chord-diagram'
import { parseChordSymbol } from './chord-symbol'

it.each([
  ['C', [60, 64, 67], null],
  ['G7', [55, 59, 62, 65], null],
  ['Eb', [63, 67, 70], null],
  ['C9', [60, 64, 67, 70, 74], null],
  ['C/E', [64, 67, 72], null],
  ['C/D', [62, 72, 76, 79], 62],
])('draws %s in root position, or over the bass it is written with', (symbol, keys, bass) => {
  expect(diagramKeys(parseChordSymbol(symbol))).toEqual({ keys, bass })
})

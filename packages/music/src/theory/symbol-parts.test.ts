import { expect, it } from 'vitest'
import { symbolParts } from './chord-symbol'

it.each([
  ['C', 'C', '', '', ''],
  ['Cmaj7', 'C', 'maj', '7', ''],
  ['Bbm7b5', 'B♭', 'm', '7♭5', ''],
  ['F#7sus4/C#', 'F♯', '', '7sus4', '/C♯'],
  ['C6/9', 'C', '', '6/9', ''],
  ['Ab7(#11)/Gb', 'A♭', '', '7(♯11)', '/G♭'],
  ['Gdim7', 'G', 'dim', '7', ''],
  ['IVmaj7', 'IV', 'maj', '7', ''],
  ['♭VII7', '♭VII', '', '7', ''],
  ['vii°7/V', 'vii', '°', '7', '/V'],
  ['V7/3', 'V', '', '7', '/3'],
  ['I6/9', 'I', '', '6/9', ''],
])('reads %s into the parts it is printed in', (symbol, root, letters, raised, bass) => {
  expect(symbolParts(symbol)).toEqual({ root, letters, raised, bass })
})

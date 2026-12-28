import { expect, it } from 'vitest'
import type { BarMarks } from '@piano/music'
import { barRoad } from './bar-road'

it.each<[string, BarMarks, readonly string[]]>([
  ['a plain bar', { barline: 'double' }, []],
  ['a first ending', { ending: 1, barline: 'repeat' }, ['1.']],
  ['a repeat played three times', { barline: 'repeat', times: 3 }, ['×3']],
  ['the end of the piece', { fine: true }, ['Fine']],
  ['the way back', { segno: true, jump: 'ds-coda' }, ['Segno', 'D.S. al Coda']],
  ['the way out', { toCoda: true }, ['To Coda']],
])('writes the signs of %s', (_, bar, signs) => {
  expect(barRoad(bar)).toEqual(signs)
})

import { expect, it } from 'vitest'
import { bassFiguresText, parseBassFigures, printedFigures } from './figured-bass'

it.each([
  ['6', ['6']],
  ['6,4', ['6', '4']],
  ['7 4 2', ['7', '4', '2']],
  ['#6/b3', ['♯6', '♭3']],
])('prints %s one figure under another', (text, printed) => {
  expect(printedFigures(text)).toEqual(printed)
})

it.each([
  ['6,4', '6 4'],
  ['#6 5+', '#6 5+'],
  ['♭7', 'b7'],
  ['#', '#'],
  ['(6) 4-3', '(6) 4-3'],
  ['xyz', null],
  ['6 x', null],
  ['(6', null],
  ['', null],
])('reads the figures %s', (text, figures) => {
  const read = parseBassFigures(text)
  expect(read && bassFiguresText(read)).toBe(figures)
})

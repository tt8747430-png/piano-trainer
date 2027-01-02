import { expect, it } from 'vitest'
import {
  bassFiguresText,
  figuresResolving,
  parseBassFigures,
  printedFigures,
  resolutionAfter,
} from './figured-bass'
import { TICKS_PER_BEAT } from './time'

it.each([
  ['6', ['6']],
  ['6,4', ['6', '4']],
  ['7 4 2', ['7', '4', '2']],
  ['#6/b3', ['♯6', '♭3']],
])('prints %s one figure under another', (text, printed) => {
  expect(printedFigures(text)).toEqual(printed.map((figure) => ({ figure })))
})

it.each([
  ['6,4', '6 4'],
  ['#6 5+', '#6 5+'],
  ['♭7', 'b7'],
  ['#', '#'],
  ['(6) 4-3', '(6) 4-3'],
  ['4->3', '4-3'],
  ['b7_#6/4~3 r=1/2n', 'b7-#6 4-3'],
  ['4-#', '4-#'],
  ['(4-3)', '(4-3)'],
  ['4-(3)', '4-(3)'],
  ['4-3-2', null],
  ['4-', null],
  ['6 r=2', null],
  ['4-3 r=0', null],
  ['xyz', null],
  ['6 x', null],
  ['(6', null],
  ['', null],
])('reads the figures %s', (text, figures) => {
  const read = parseBassFigures(text)
  expect(read && bassFiguresText(read)).toBe(figures)
})

it.each([
  ['6 #4-3', [{ figure: '6' }, { figure: '♯4', resolution: '3' }]],
  ['(4-#)', [{ figure: '(4', resolution: '♯)' }]],
  ['aside', [{ figure: 'aside' }]],
])('prints the suspensions of %s with their resolutions on the same rows', (text, printed) => {
  expect(printedFigures(text)).toEqual(printed)
})

it.each([
  ['4-3', 4, 2],
  ['4-3', 3, 2],
  ['4-3', 1.5, 1],
  ['4-3', 5, 2.5],
  ['4-3r=3', 4, 3],
  ['4-3 r=2/3', 4, 2 / 3],
  ['4-3 r=1/4n', 4, 1],
  ['4-3 r=n', 4, 4],
  ['6 4', 4, null],
  ['aside', 4, null],
])('resolves %s over %d beats after %s', (text, beats, after) => {
  expect(resolutionAfter(text, beats * TICKS_PER_BEAT, '4/4')).toBe(after && after * TICKS_PER_BEAT)
})

it.each([
  ['a dotted quarter', 3, 2],
  ['a dotted half', 6, 4],
  ['a dotted eighth', 1.5, 1],
  ['a quarter', 2, 1],
  ['a half', 4, 2],
])(
  'resolves over %s in 6/8 after two thirds of a dotted note, half of another',
  (_, eighths, after) => {
    const eighth = TICKS_PER_BEAT / 3
    expect(resolutionAfter('4-3', eighths * eighth, '6/8')).toBe(after * eighth)
  },
)

it.each([
  ['4-3', 2, 4, '4-3'],
  ['4-3', 4, 4, '4-3 r=4'],
  ['4-3', 1.5, 1, '4-3 r=1.5'],
  ['4-3', 4 / 3, 1, '4-3 r=4/3'],
  ['4-3 r=1', 4, 4, '4-3 r=1'],
  ['6 4', 4, 4, '6 4'],
])('says when %s resolves after %d beats of %d', (text, after, beats, said) => {
  expect(figuresResolving(text, after * TICKS_PER_BEAT, beats * TICKS_PER_BEAT, '4/4')).toBe(said)
})

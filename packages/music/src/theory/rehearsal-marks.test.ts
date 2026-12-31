import { expect, it } from 'vitest'
import {
  readRehearsals,
  rehearsalPlaceOf,
  rehearsalTexts,
  type BarMarks,
  type RehearsalMark,
} from './bar-marks'

const marked = (count: RehearsalMark['count'], from?: number): BarMarks => ({
  rehearsalMark: { count, ...(from === undefined ? {} : { from }) },
})
const letter = marked('letters')
const number = marked('numbers')
const bar = marked('bars')

it.each<[string, BarMarks[], string]>([
  ['letters', [letter, {}, letter, letter], 'A B C'],
  ['letters and numbers apart', [letter, number, letter, number], 'A 1 B 2'],
  ['letters from C', [letter, marked('letters', 3), letter, number], 'A C D 1'],
  ['numbers from 5', [number, letter, marked('numbers', 5), number, letter], '1 A 5 6 B'],
  ['double letters after Z', [marked('letters', 26), letter, letter], 'Z AA BB'],
  ['bar numbers', [letter, {}, bar, letter], 'A 3 B'],
  ['bar numbers after a new number', [bar, { ...bar, numberFrom: 12 }, bar], '1 12 13'],
  ['bar numbers past an uncounted bar', [{}, { uncounted: true }, bar], '2'],
])('prints %s', (_, bars, texts) => {
  expect([...rehearsalTexts(bars, false).values()].join(' ')).toBe(texts)
})

it('leaves a pickup out of a bar number', () => {
  expect(rehearsalTexts([{}, {}, bar], true).get(2)).toBe('2')
})

it.each([
  ['C', { count: 'letters', from: 3 }],
  [' bb ', { count: 'letters', from: 28 }],
  ['12', { count: 'numbers', from: 12 }],
  ['0', null],
  ['1000', null],
  ['AB', null],
  ['12a', null],
])('reads the place %j', (text, place) => {
  expect(rehearsalPlaceOf(text)).toEqual(place)
})

it.each<[string, (string | undefined)[], (BarMarks['rehearsalMark'] | undefined)[]]>([
  ['the next letters', ['A', 'B'], [{ count: 'letters' }, { count: 'letters' }]],
  ['a letter further on', ['A', 'D'], [{ count: 'letters' }, { count: 'letters', from: 4 }]],
  [
    'the next numbers',
    [undefined, '1', '2'],
    [undefined, { count: 'numbers' }, { count: 'numbers' }],
  ],
  [
    'bar numbers',
    [undefined, '2', undefined, '4'],
    [undefined, { count: 'bars' }, undefined, { count: 'bars' }],
  ],
  ['a number further on', ['12', '13'], [{ count: 'numbers', from: 12 }, { count: 'numbers' }]],
  ['letters no count can show', ['A', 'XY'], [{ count: 'letters' }, { count: 'letters' }]],
])('finds the count of %s', (_, texts, marks) => {
  const written = new Map(texts.flatMap((text, i) => (text ? [[i, text] as const] : [])))
  const found = readRehearsals(
    written,
    texts.map(() => ({})),
    false,
  )
  expect(texts.map((_text, i) => found.get(i))).toEqual(marks)
})

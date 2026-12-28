import { expect, it } from 'vitest'
import { withTableSize } from './table-size'

const cell = (text: string) => ({ en: text, ru: text })
const BLANK = cell('')
const TABLE = { kind: 'table' as const, rows: [[cell('a'), cell('b')], [cell('c')]] }

it.each([
  [
    2,
    2,
    [
      [cell('a'), cell('b')],
      [cell('c'), BLANK],
    ],
  ],
  [
    3,
    2,
    [
      [cell('a'), cell('b')],
      [cell('c'), BLANK],
      [BLANK, BLANK],
    ],
  ],
  [2, 1, [[cell('a')], [cell('c')]]],
])('makes a table of %i rows and %i columns', (rows, columns, expected) => {
  expect(withTableSize(TABLE, rows, columns).rows).toEqual(expected)
})

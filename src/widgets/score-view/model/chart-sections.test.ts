import { expect, it } from 'vitest'
import { gridRows } from './chart-sections'

const BAR = { cells: 3, slot: 3 }
const UPBEAT = { cells: 1, slot: 3 }

it.each([
  ['keeps whole lines of four after an upbeat', [UPBEAT, BAR, BAR, BAR, BAR, BAR], [1, 4, 1], 9],
  ['keeps an upbeat in line with a section that fits beside it', [UPBEAT, BAR, BAR], [3], 0],
  ['fills the lines from the left without an upbeat', [BAR, BAR, BAR, BAR, BAR], [4, 1], 0],
])('%s', (_, bars, lengths, column) => {
  const rows = gridRows(bars, 12)
  expect(rows.map((row) => row.length)).toEqual(lengths)
  expect(rows[0]?.[0]?.column).toBe(column)
})

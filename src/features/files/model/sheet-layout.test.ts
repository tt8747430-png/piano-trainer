import { expect, it } from 'vitest'
import { fitted, pagesOnSheets, sheetFor } from './sheet-layout'

const UPRIGHT = { width: 200, height: 300 }
const SIDEWAYS = { width: 300, height: 200 }

it.each([
  ['upright pages side by side', UPRIGHT, false, [300, 200], [0, 0], [150, 0]],
  ['wide pages one above the other', SIDEWAYS, false, [200, 300], [0, 0], [0, 150]],
  ['a booklet of upright pages about its fold', UPRIGHT, true, [300, 200], [0, 0], [150, 0]],
  ['a booklet of wide pages about its fold', SIDEWAYS, true, [300, 200], [0, 0], [150, 0]],
])('lays %s', (_, page, booklet, size, first, second) => {
  const { width, height, halves } = sheetFor(page, booklet)
  expect([width, height]).toEqual(size)
  expect(halves.map(({ x, y }) => [x, y])).toEqual([first, second])
})

it.each([
  [UPRIGHT, { x: 150, y: 0, width: 150, height: 200 }, [158.33, 0, 133.33, 200]],
  [SIDEWAYS, { x: 0, y: 150, width: 200, height: 150 }, [0, 158.33, 200, 133.33]],
])('fits a page of %o in the middle of its half', (page, half, box) => {
  const { x, y, width, height } = fitted(page, half)
  ;[x, y, width, height].forEach((value, i) => expect(value).toBeCloseTo(box[i] ?? 0, 1))
})

it.each([
  [
    3,
    false,
    [
      [0, 1],
      [2, null],
    ],
  ],
  [
    5,
    true,
    [
      [null, 0],
      [1, null],
      [null, 2],
      [3, 4],
    ],
  ],
])('puts %i pages on sheets, as a booklet: %s', (count, booklet, pairs) => {
  expect(pagesOnSheets(count, booklet)).toEqual(pairs)
})

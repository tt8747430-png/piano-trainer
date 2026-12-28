import { expect, it } from 'vitest'
import { arrangeTags } from './key-tags'

const row = (gap: number, widths: readonly number[]) =>
  widths.map((w, at) => ({ x: 20 + at * gap, w }))

const covered = (spans: readonly { x: number; w: number }[]) => {
  const placed = arrangeTags(spans)
  return placed.some((one, i) =>
    placed.some(
      (other, j) =>
        i < j &&
        one.raised === other.raised &&
        Math.abs(one.x - other.x) < ((spans[i]?.w ?? 0) + (spans[j]?.w ?? 0)) / 2,
    ),
  )
}

const SOLFEGE = [26, 26, 26, 26, 42, 26, 26, 26]

it('keeps names that fit in one row, each over its own key', () => {
  const spans = row(30, [22, 22, 22])
  expect(arrangeTags(spans)).toEqual(spans.map(({ x }) => ({ x, raised: false })))
})

it('raises every other name when a scale is too narrow for them, and covers none', () => {
  const spans = row(27, SOLFEGE)
  const placed = arrangeTags(spans)
  expect(placed.map(({ x }) => x)).toEqual(spans.map(({ x }) => x))
  expect(placed.some(({ raised }) => raised)).toBe(true)
  expect(covered(spans)).toBe(false)
})

it('moves a name aside only when both rows are full', () => {
  expect(covered(row(12, SOLFEGE))).toBe(false)
})

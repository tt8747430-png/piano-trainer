import { expect, it } from 'vitest'
import { PIANO_LAYOUT } from '../keyboard-layout'
import { arrangeTags, keyTags, tagBottoms, tagScale } from './key-tags'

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

it('keeps a raised name on a low keyboard by moving both rows down', () => {
  const [lower = 0, upper = 0] = tagBottoms([
    { y: 30, raised: false },
    { y: 30, raised: true },
  ])
  expect(upper).toBeGreaterThanOrEqual(26)
  expect(lower - upper).toBe(21)
  expect(tagBottoms([{ y: 30, raised: false }])).toEqual([30])
})

it('lets names grow with the text only while each stays over its own key', () => {
  expect(tagScale(row(60, [26, 26, 26]), 1.5)).toBe(1.5)
  expect(tagScale(row(18, SOLFEGE), 1.5)).toBe(1)
})

it.each([
  { fill: 'scale', down: false, paint: 'var(--key-scale)' },
  { fill: 'tonic', down: false, paint: 'var(--primary)' },
  { fill: 'scale', down: true, paint: 'var(--play)' },
  { fill: 'rh', down: false, paint: 'var(--hand-rh)' },
] as const)(
  'paints the name of a $fill key, sounding: $down, in $paint',
  ({ fill, down, paint }) => {
    const [geometry] = PIANO_LAYOUT.keys
    const look = { fill, down, label: { kind: 'mark', text: 'C' } } as const
    const [tag] = geometry
      ? keyTags([{ geometry, look, name: 'C', description: 'C', chosen: undefined }], null)
      : []
    expect(tag?.paint).toBe(paint)
  },
)

it.each([
  ['alone', {}, '✓'],
  ['with its note', { label: { kind: 'mark', text: 'G' } }, '✓ G'],
] as const)('ticks a right key %s', (_, named, text) => {
  const [geometry] = PIANO_LAYOUT.keys
  const look = { fill: 'right', down: false, ...named } as const
  const tags = geometry
    ? keyTags([{ geometry, look, name: 'G', description: 'G', chosen: undefined }], null)
    : []
  expect(tags.map((tag) => tag.text)).toEqual([text])
})

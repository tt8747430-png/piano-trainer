import { describe, expect, it } from 'vitest'
import { chordLabels, chordLabelWidth } from './chord-label'

const CROWDED = [
  { x: 105, symbol: 'D♭' },
  { x: 190, symbol: 'E°7/D♭' },
  { x: 238, symbol: 'D♭' },
  { x: 255, symbol: 'D♭' },
  { x: 270, symbol: 'D♭/F' },
  { x: 290, symbol: 'D♭/A♭' },
  { x: 308, symbol: 'A♭7' },
]

describe('chord symbols along a line', () => {
  it('stand over their beats when there is room', () => {
    const chords = [
      { x: 20, symbol: 'C' },
      { x: 120, symbol: 'G7' },
    ]
    expect(chordLabels(chords, 300, 16)).toEqual([
      { x: 20, size: 16 },
      { x: 120, size: 16 },
    ])
  })

  it('stay inside the line and clear of each other in a crowded last bar', () => {
    const end = 326
    const placed = chordLabels(CROWDED, end, 12)
    const right = placed.map(
      ({ x, size }, at) => x + chordLabelWidth(CROWDED[at]?.symbol ?? '', size),
    )
    expect(right.at(-1)).toBeLessThanOrEqual(end + 0.01)
    placed.slice(1).forEach(({ x }, at) => expect(x).toBeGreaterThan(right[at] ?? 0))
    expect(placed[0]?.x).toBe(105)
  })
})

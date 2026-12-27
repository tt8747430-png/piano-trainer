import { describe, expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@/shared/lib/music'
import { voiceGrid } from './rhythm'

const BEAT = TICKS_PER_BEAT
const EIGHTH = BEAT / 2
const SIXTEENTH = BEAT / 4
const THIRD_OF_SIXTEENTH = SIXTEENTH / 3

const groups = (...lengths: readonly number[]) => {
  const spans: { start: number; end: number }[] = []
  for (const length of lengths) {
    const start = spans.at(-1)?.end ?? 0
    spans.push({ start, end: start + length })
  }
  const grid = voiceGrid(spans, '4/4', 4 * BEAT)
  const found = spans.flatMap(({ start }) => grid.tupletAt(start) ?? [])
  return [...new Set(found)].map(({ start, end, tuplet }) => [start / BEAT, end / BEAT, tuplet.num])
}

const ending = [THIRD_OF_SIXTEENTH, THIRD_OF_SIXTEENTH, THIRD_OF_SIXTEENTH]
const opening = [EIGHTH, SIXTEENTH, SIXTEENTH, EIGHTH, SIXTEENTH, SIXTEENTH]

describe('how much of a bar a triplet takes in', () => {
  it('is only the sixteenth that is divided, after plain rhythms', () => {
    expect(groups(...opening, SIXTEENTH, 3 * SIXTEENTH, 3 * SIXTEENTH, ...ending)).toEqual([
      [3.75, 4, 3],
    ])
  })

  it('stays so when a note is held over the beats before it, or into it', () => {
    const [first = 0, ...rest] = ending
    expect(groups(...opening, SIXTEENTH, 6 * SIXTEENTH, ...ending)).toEqual([[3.75, 4, 3]])
    expect(groups(...opening, SIXTEENTH, 6 * SIXTEENTH + first, ...rest)).toEqual([[3.75, 4, 3]])
  })

  it('is half a beat for three triplet sixteenths before an eighth', () => {
    const sixth = BEAT / 6
    expect(groups(sixth, sixth, sixth, EIGHTH, 3 * BEAT)).toEqual([[0, 0.5, 3]])
  })

  it('is one beat each where every beat has its own triplet', () => {
    const third = BEAT / 3
    const swung = [2 * third, third]
    const beats = [
      [0, 1, 3],
      [1, 2, 3],
      [2, 3, 3],
      [3, 4, 3],
    ]
    expect(groups(...swung, ...swung, ...swung, ...swung)).toEqual(beats)
    expect(groups(...swung, ...swung, ...swung, third, third, third)).toEqual(beats)
    expect(groups(...swung, ...swung, BEAT, ...swung)).toEqual(
      beats.filter(([start]) => start !== 2),
    )
    expect(groups(BEAT, BEAT, ...swung, third, third, third)).toEqual(beats.slice(2))
  })

  it('is the whole beat or half bar where the notes divide that', () => {
    const third = BEAT / 3
    expect(groups(third, third, third, 3 * BEAT)).toEqual([[0, 1, 3]])
    expect(groups(2 * third, 2 * third, 2 * third, 2 * BEAT)).toEqual([[0, 2, 3]])
    expect(groups(2 * third, 4 * third, 2 * BEAT)).toEqual([[0, 2, 3]])
  })
})

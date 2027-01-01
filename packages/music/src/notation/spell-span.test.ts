import { describe, expect, it } from 'vitest'
import { barTicks, TICKS_PER_BEAT, type Meter } from '@piano/music'
import { writtenBar } from './beats'
import { spellSpan, syncopatesBar, voiceGrid } from './rhythm'

const BEAT = TICKS_PER_BEAT
const barOf = (meter: Meter, ticks: number) =>
  writtenBar([{ beats: 0 }, { beats: ticks / BEAT }], 1, meter).beats
const offBeat = { start: BEAT / 2, end: BEAT / 2 + BEAT }

const written = (syncopations: 'simple' | 'atBeats', barTicks = 2 * BEAT, meter: Meter = '2/4') => {
  const grid = voiceGrid([{ start: 0, end: BEAT / 2 }, offBeat], meter, barTicks)
  return spellSpan(offBeat, { meter, bar: barOf(meter, barTicks), grid, syncopations }).length
}

describe('how a span of time is written as note values', () => {
  it('writes an off-beat crotchet as one note inside two beats', () => {
    expect(written('simple')).toBe(1)
    expect(written('simple', 4 * BEAT, '4/4')).toBe(1)
  })

  it('ties it across the beat when syncopations are written at the beats', () => {
    expect(written('atBeats')).toBe(2)
  })

  it('never writes a syncopation across the middle of a 4/4 bar', () => {
    const across = { start: BEAT + BEAT / 2, end: 2 * BEAT + BEAT / 2 }
    const grid = voiceGrid([across], '4/4', 4 * BEAT)
    expect(
      spellSpan(across, { meter: '4/4', bar: barOf('4/4', 4 * BEAT), grid, syncopations: 'simple' })
        .length,
    ).toBe(2)
  })

  it('writes a half note between two crotchets that fill a 4/4 bar, one of them silent too', () => {
    const first = { start: 0, end: BEAT }
    const half = { start: BEAT, end: 3 * BEAT }
    const last = { start: 3 * BEAT, end: 4 * BEAT }
    const quavers = [
      { start: 3 * BEAT, end: 3.5 * BEAT },
      { start: 3.5 * BEAT, end: 4 * BEAT },
    ]
    const fills = (...spans: (typeof half)[]) =>
      syncopatesBar(half, spans, '4/4', barOf('4/4', 4 * BEAT))
    expect(fills(first, half, last)).toBe(true)
    expect(fills(first, half)).toBe(true)
    expect(fills(half)).toBe(false)
    expect(fills(first, half, ...quavers)).toBe(false)
  })

  it('absorbs a sliver shorter than any note value instead of failing', () => {
    const span = { start: 0, end: BEAT + 14 }
    const grid = voiceGrid([span], '4/4', 4 * BEAT)
    const pieces = spellSpan(span, { meter: '4/4', bar: barOf('4/4', 4 * BEAT), grid })
    expect(pieces.map((piece) => piece.tick)).toEqual([0])
  })

  it('finds a triplet at the end of an irregular bar, aligned to the bar’s end', () => {
    const barTicks = 4 * BEAT + (31 * BEAT) / 32
    const sixteenth = BEAT / 4
    const third = sixteenth / 6
    const from = barTicks - sixteenth
    const spans = [
      { start: 0, end: from },
      { start: from, end: from + 2 * third },
      { start: from + 2 * third, end: from + 4 * third },
      { start: from + 4 * third, end: barTicks },
    ]
    const grid = voiceGrid(spans, '4/4', barTicks)
    expect(grid.tupletAt(from + 2 * third)).toMatchObject({ start: from, end: barTicks })
    const [, triplet] = spans
    const pieces = triplet
      ? spellSpan(triplet, { meter: '4/4', bar: barOf('4/4', barTicks), grid })
      : []
    expect(pieces).toHaveLength(1)
  })
})

it.each([
  ['6/8', BEAT / 6, BEAT, ['8.', '8']],
  ['4/4', BEAT / 8, BEAT, ['16.', '8']],
  ['6/8', BEAT / 4, BEAT, ['16.', '8.']],
] as const)(
  'in %s writes what is left of a beat after %i ticks plainly',
  (meter, start, end, values) => {
    const rest = { start, end }
    const ticks = barTicks(meter)
    const grid = voiceGrid([{ start: 0, end: start }, rest], meter, ticks)
    const pieces = spellSpan(rest, { meter, bar: barOf(meter, ticks), grid })
    expect(pieces.map(({ duration }) => duration.value + '.'.repeat(duration.dots))).toEqual(values)
  },
)

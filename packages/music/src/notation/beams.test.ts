import { describe, expect, it } from 'vitest'
import {
  beatsPerBar,
  C_MAJOR,
  meterParts,
  midi,
  note,
  type BarMarks,
  type Meter,
} from '@piano/music'
import { beamPlan, beamPlaceAt, type BeamGrouping } from './beams'
import { notate } from './notate'
import type { TimedMusic } from './types'
import { ticksOf } from './values'

interface Written {
  readonly meter: Meter
  readonly bars: readonly string[]
  readonly marks?: readonly BarMarks[]
  readonly grouping?: readonly number[]
  readonly beams?: BeamGrouping
}

function beamed({ meter, bars, marks = [], grouping, beams }: Written): string {
  const full = beatsPerBar(meter)
  const whole = ticksOf({ value: 1, dots: 0 }, meter)
  const barTicks = (whole * meterParts(meter).count) / meterParts(meter).unit
  const notes: TimedMusic['notes'][number][] = []
  let tick = 0
  const placed = bars.map((bar, at) => {
    const startTick = tick
    for (const value of bar.split(' ')) {
      const durationTicks = whole / Number(value.replace('r', ''))
      if (!value.startsWith('r'))
        notes.push({
          midi: midi(72),
          spelled: note('C'),
          hand: 'rh',
          startTick: tick,
          durationTicks,
        })
      tick += durationTicks
    }
    const beats = (full * (tick - startTick)) / barTicks
    return { ...marks[at], startTick, beats, ...(grouping ? { grouping } : {}) }
  })
  const { measures } = notate({ key: C_MAJOR, meter, bars: placed, notes, chords: [] })
  return measures
    .map((measure) => {
      const events = measure.staves.treble[0]?.events ?? []
      return beamPlan(events, measure, meter, beams)
        .beams.map((beam) => beam.length)
        .join(' ')
    })
    .join(' | ')
}

const EIGHT = '8 8 8 8 8 8 8 8'

describe('how many notes each beam joins', () => {
  it.each<[string, Written, string]>([
    ['half bars in 4/4', { meter: '4/4', bars: [EIGHT] }, '4 4'],
    ['beats when asked', { meter: '4/4', bars: [EIGHT], beams: 'beat' }, '2 2 2 2'],
    ['the whole bar in 3/4', { meter: '3/4', bars: ['8 8 8 8 8 8'] }, '6'],
    ['semiquavers by the beat', { meter: '2/4', bars: ['16 16 16 16 8 8'] }, '4 2'],
    ['dotted beats in 6/8', { meter: '6/8', bars: ['8 8 8 8 8 8'] }, '3 3'],
    ['half bars in 6/4', { meter: '6/4', bars: ['8 8 8 8 8 8 4 2'] }, '6'],
    ['the usual groups in 5/8', { meter: '5/8', bars: ['8 8 8 8 8'] }, '3 2'],
    ['the bar’s own groups', { meter: '5/8', bars: ['8 8 8 8 8'], grouping: [2, 3] }, '2 3'],
    [
      'the bar’s own groups by the beat too',
      { meter: '5/8', bars: ['8 8 8 8 8'], grouping: [2, 3], beams: 'beat' },
      '2 3',
    ],
    [
      'semiquavers by the groups of an irregular bar',
      { meter: '5/8', bars: ['16 16 16 16 16 16 16 16 16 16'] },
      '6 4',
    ],
    ['nothing over a rest', { meter: '2/4', bars: ['8 r8 8 8'] }, '2'],
    [
      'a pickup by the beats before its bar line',
      { meter: '6/8', bars: ['8 8', '8 8 8 8 8 8'] },
      '2 | 3 3',
    ],
    [
      'the bar before a repeat from its own start',
      { meter: '6/8', bars: ['8', '8 8 8 8 8'], marks: [{}, { barline: 'repeat' }] },
      ' | 3 2',
    ],
  ])('%s', (_, bar, expected) => {
    expect(beamed(bar)).toBe(expected)
  })
})

it('places a note under the same beam and beat as the score draws', () => {
  const quaver = ticksOf({ value: 8, dots: 0 }, '7/8')
  const places = Array.from({ length: 7 }, (_, at) =>
    beamPlaceAt('7/8', at * quaver, 'timeSignature', [3, 2, 2]),
  )
  expect(places.map(({ group }) => group)).toEqual([0, 0, 0, 1, 1, 2, 2])
  expect(places.map(({ pulse }) => pulse)).toEqual([0, 0, 0, 1, 1, 2, 2])
})

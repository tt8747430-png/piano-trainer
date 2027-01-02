import { describe, expect, it } from 'vitest'
import { beatsPerBar, countTicks, TICKS_PER_BEAT, type Meter } from '@piano/music'
import { arrange } from './arrange'
import { parseFigure } from './figure'
import { chordNamed, keyNamed, patternOf } from './testing'
import type { Chart, ChartChord, EventPattern } from './types'

const OOM_PAH: EventPattern = {
  id: 'oom-pah',
  rh: {
    kind: 'events',
    events: parseFigure('4/4 C, 12/4 C'),
    inThree: parseFigure('4/4 C, 8/4 C'),
  },
  lh: {
    kind: 'events',
    events: parseFigure('0/4 1, 8/4 5'),
    inThree: parseFigure('0/4 1'),
  },
}
const LATE = patternOf({ rh: '6/2 3, 8/8 5', lh: '0/2 1, 2/2 5, 4/2 8' })
const EIGHTHS = patternOf({ rh: '0/2 1, 2/2 3, 4/2 5, 6/2 3, 8/2 1, 10/2 3', lh: '0/16 1' })

const countsOf = (
  pattern: EventPattern,
  meter: Meter,
  grouping?: readonly number[],
  chords: readonly ChartChord[] = [chordNamed('C', beatsPerBar(meter))],
) => {
  const chart: Chart = {
    key: keyNamed('C'),
    meter,
    ...(grouping ? { grouping } : {}),
    sections: [{ systems: [[{ beats: beatsPerBar(meter), chords }]] }],
  }
  const { notes } = arrange(chart, { tonic: keyNamed('C').tonic, pattern })
  const count = countTicks(meter)
  const struck = (hand: 'lh' | 'rh') =>
    [
      ...new Set(
        notes
          .filter((n) => n.hand === hand)
          .map((n) => `${n.startTick / count + 1}/${n.durationTicks / count}`),
      ),
    ].join(' ')
  return [struck('lh'), struck('rh')]
}

describe('a bar of three eighths is played as a small bar of three', () => {
  it.each<[string, EventPattern, Meter, string, string]>([
    ['bass, chord, chord', OOM_PAH, '3/8', '1/1', '2/1 3/1'],
    ['bass, chord, chord', OOM_PAH, '[3]/8', '1/1', '2/1 3/1'],
    ['bass, chord, chord', OOM_PAH, '3/16', '1/1', '2/1 3/1'],
    ['a right hand that comes in late', LATE, '3/8', '1/0.5 1.5/0.5 2/0.5', '2.5/0.5 3/1'],
  ])('%s in %s', (_figure, pattern, meter, left, right) => {
    expect(countsOf(pattern, meter)).toEqual([left, right])
  })
})

describe('a pattern’s beats fall on the beats of an uneven bar', () => {
  it.each<[Meter, readonly number[] | undefined, string, string]>([
    ['7/8', [3, 2, 2], '1/3', '4/2 6/2'],
    ['7/8', [2, 2, 3], '1/2', '3/2 5/3'],
    ['7/8', undefined, '1/2', '3/2 5/3'],
    ['5/8', [3, 2], '1/3', '4/2'],
    ['5/8', [2, 3], '1/2', '3/3'],
    ['3+2+2/8', undefined, '1/3', '4/2 6/2'],
    ['8/8', undefined, '1/3', '4/3 7/2'],
    ['7/16', [3, 2, 2], '1/3', '4/2 6/2'],
    ['11/8', undefined, '1/3 7/3', '4/3 10/2'],
    ['9/8', [2, 2, 2, 3], '1/2 5/2', '3/2 7/3'],
    ['5/4', [2, 3], '1/1 3/1', '2/1 4/1 5/1'],
    ['5/4', undefined, '1/1 4/1', '2/1 3/1 5/1'],
  ])('%s grouped %j', (meter, grouping, left, right) => {
    expect(countsOf(OOM_PAH, meter, grouping)).toEqual([left, right])
  })

  it('splits a beat of three eighths long and short', () => {
    expect(countsOf(EIGHTHS, '7/8', [3, 2, 2])[1]).toBe('1/2 3/1 4/1 5/1 6/1 7/1')
  })

  it('starts again on the beat where a long chord comes', () => {
    const chords = [chordNamed('C', 1.5), chordNamed('F', 2)]
    expect(countsOf(OOM_PAH, '7/8', [3, 2, 2], chords)).toEqual(['1/3 4/2', '6/2'])
  })
})

it('a compound bar keeps its own figure', () => {
  const pattern: EventPattern = {
    ...OOM_PAH,
    lh: {
      kind: 'events',
      events: parseFigure('0/2 1, 2/2 5'),
      inCompound: parseFigure('0/2 1, 2/2 5, 4/2 8', { perBeat: 6 }),
    },
  }
  expect(countsOf(pattern, '6/8')).toEqual(['1/1 2/1 3/1', '4/3'])
  expect(countsOf(pattern, '[3+3]/8')).toEqual(['1/1 2/1 3/1', '4/3'])
  expect(TICKS_PER_BEAT).toBe(3 * countTicks('6/8'))
})

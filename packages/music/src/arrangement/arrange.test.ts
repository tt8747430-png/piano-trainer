import { describe, expect, it } from 'vitest'
import {
  keySymbol,
  note,
  parseKey,
  TICKS_PER_BEAT,
  type Key,
  type Meter,
  type SpelledNote,
} from '@piano/music'
import { arrange } from './arrange'
import { parseFigure } from './figure'
import type { Chart, EventPattern } from './types'

const PLAIN: EventPattern = {
  id: 'plain',
  rh: { kind: 'events', events: parseFigure('0/16 C') },
  lh: { kind: 'events', events: parseFigure('0/16 1') },
}

const keyNamed = (text: string): Key => {
  const key = parseKey(text)
  if (!key) throw new Error(`not a key: ${text}`)
  return key
}

const chartIn = (opening: string, change?: string): Chart => ({
  key: keyNamed(opening),
  meter: '4/4',
  sections: [
    {
      systems: [
        [
          { beats: 4, chords: [{ root: note('D'), quality: 'min', beats: 4 }] },
          {
            beats: 4,
            chords: [{ root: note('D'), quality: 'min', beats: 4 }],
            ...(change ? { keyChange: keyNamed(change) } : {}),
          },
        ],
      ],
    },
  ],
})

const keysPlayed = (chart: Chart, tonic: SpelledNote) => {
  const { key, bars } = arrange(chart, { tonic, pattern: PLAIN })
  const change = bars[1]?.keyChange
  return [keySymbol(key), change ? keySymbol(change) : null]
}

describe('a chart is played in its own mode, and changes to the mode it writes', () => {
  it.each([
    ['D dorian', undefined, note('D'), ['D dorian', null]],
    ['D dorian', undefined, note('E'), ['E dorian', null]],
    ['Dm', 'D dorian', note('D'), ['Dm', 'D dorian']],
    ['Dm', 'D dorian', note('G'), ['Gm', 'G dorian']],
    ['D dorian', 'Dm', note('D'), ['D dorian', 'Dm']],
    ['C', 'E', note('F', 1), ['F#', 'B♭']],
    ['open', undefined, note('D'), ['open', null]],
  ])('%s then %s, played from %o: %j', (opening, change, tonic, keys) => {
    expect(keysPlayed(chartIn(opening, change), tonic)).toEqual(keys)
  })
})

const PULSE: EventPattern = {
  id: 'pulse',
  rh: { kind: 'events', events: parseFigure('0/4 C, 4/4 C, 8/4 C, 12/4 C') },
  lh: { kind: 'events', events: parseFigure('0/16 1') },
}

const rootsPlayed = (
  pattern: EventPattern,
  beats: readonly number[],
  before = 0,
  meter: Meter = '4/4',
) => {
  const length = before + beats.reduce((sum, each) => sum + each, 0)
  const chart: Chart = {
    key: keyNamed('C'),
    meter,
    sections: [
      {
        systems: [
          [
            {
              beats: length,
              ...(before ? { beatsBeforeChords: before } : {}),
              chords: beats.map((each, i) => ({
                root: note(i % 2 === 0 ? 'C' : 'F'),
                quality: 'maj',
                beats: each,
              })),
            },
            { beats: 4, chords: [{ root: note('C'), quality: 'maj', beats: 4 }] },
          ],
        ],
      },
    ],
  }
  const { notes } = arrange(chart, { tonic: note('C'), pattern })
  const beatOf = (ticks: number) => ticks / TICKS_PER_BEAT
  return notes
    .filter((n) => n.hand === 'lh' && beatOf(n.startTick) < length)
    .map((n) => `${n.spelled.letter} ${beatOf(n.startTick) + 1}/${beatOf(n.durationTicks)}`)
}

describe('a chord that comes while the pattern holds a note', () => {
  it.each<[string, EventPattern, readonly number[], number, readonly string[]]>([
    ['for the last beat', PLAIN, [3, 1], 0, ['C 1/3', 'F 4/1']],
    ['on beat 2', PLAIN, [1, 1, 2], 0, ['C 1/1', 'F 2/1', 'C 3/2']],
    ['late in the bar', PLAIN, [1], 3, ['C 4/1']],
    ['under a right hand that goes on', PULSE, [3, 1], 0, ['C 1/3', 'F 4/1']],
  ])('is struck again: %s', (_when, pattern, beats, before, played) => {
    expect(rootsPlayed(pattern, beats, before)).toEqual(played)
  })

  it('stays silent in a pickup', () => {
    expect(rootsPlayed(PLAIN, [1])).toEqual([])
  })
})

describe('a bar longer than the pattern', () => {
  it.each<[Meter, readonly number[], readonly string[]]>([
    ['3/2', [6], ['C 1/4', 'C 5/2']],
    ['3/2', [5, 1], ['C 1/4', 'C 5/1', 'F 6/1']],
    ['4/2', [8], ['C 1/4', 'C 5/4']],
  ])('is played to its end: %s, chords of %j beats', (meter, beats, played) => {
    expect(rootsPlayed(PLAIN, beats, 0, meter)).toEqual(played)
  })
})

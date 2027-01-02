import { describe, expect, it } from 'vitest'
import {
  keySymbol,
  midi,
  note,
  parseChordSymbol,
  PIANO,
  TICKS_PER_BEAT,
  type Meter,
  type PlacedSpan,
  type SpelledNote,
} from '@piano/music'
import { arrange } from './arrange'
import { parseFigure } from './figure'
import { chordNamed, keyNamed, patternOf, pitchName } from './testing'
import type { Chart, EventPattern, TunePattern } from './types'

const PLAIN: EventPattern = {
  id: 'plain',
  rh: { kind: 'events', events: parseFigure('0/16 C') },
  lh: { kind: 'events', events: parseFigure('0/16 1') },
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

it.each([
  ['C5', '0/16 1+3+5+8', [60, 67, 72]],
  ['C5', '0/16 T', [60, 67]],
  ['C5', '0/16 T1', [67, 72]],
  ['C', '0/16 1+3+5+8', [60, 64, 67, 72]],
])('%s strikes each key of %s once', (symbol, figure, keys) => {
  const chart: Chart = {
    key: keyNamed('C'),
    meter: '4/4',
    sections: [
      {
        systems: [
          [
            {
              beats: 4,
              chords: [{ ...parseChordSymbol(symbol), beats: 4 }],
            },
          ],
        ],
      },
    ],
  }
  const pattern: EventPattern = {
    ...PLAIN,
    rh: { kind: 'events', events: parseFigure(figure) },
  }
  const { notes } = arrange(chart, { tonic: note('C'), pattern })
  expect(notes.filter((n) => n.hand === 'rh').map((n) => n.midi)).toEqual(keys)
})

it('holds every tie of a long song, and is quick about it', { timeout: 1000 }, () => {
  const bars = 600
  const pairs = [0, 2, 4, 6]
  const eighth = TICKS_PER_BEAT / 2
  const keys = [60, 64, 67].map(midi)
  const rh = pairs.flatMap((pair) =>
    [pair, pair + 1].flatMap((at) =>
      keys.map((key) => ({
        midi: key,
        spelled: note('C'),
        startTick: at * eighth,
        durationTicks: eighth,
      })),
    ),
  )
  const chart: Chart = {
    key: keyNamed('C'),
    meter: '4/4',
    sections: [
      {
        systems: [
          Array.from({ length: bars }, () => ({ beats: 4, chords: [], hands: { rh, lh: rh } })),
        ],
      },
    ],
    spans: Array.from({ length: bars }, (_, bar) =>
      pairs.map((pair): PlacedSpan => ({
        kind: 'tie',
        hand: 'rh',
        from: (bar * 8 + pair) * eighth,
        to: (bar * 8 + pair + 1) * eighth,
      })),
    ).flat(),
  }
  const { notes } = arrange(chart, { tonic: note('C'), pattern: PLAIN })
  const held = notes.filter((n) => n.heldUntil === n.startTick + 2 * eighth)
  expect(held).toHaveLength(bars * pairs.length * keys.length)
})

describe('what a repeat plays', () => {
  const C = note('C')
  const SILENT: EventPattern = {
    id: 'silent',
    rh: { kind: 'events', events: [] },
    lh: { kind: 'events', events: [] },
  }
  const WALK: EventPattern = {
    ...SILENT,
    lh: { kind: 'events', events: parseFigure('0/4 1, 4/4 5, 8/4 8, 12/4 3') },
  }
  const melody = [72, 74, 76, 77].map((key, beat) => ({
    midi: midi(key),
    spelled: C,
    startTick: beat * TICKS_PER_BEAT,
    durationTicks: TICKS_PER_BEAT,
    ...(beat === 3 ? { marks: { passes: [2] as const } } : {}),
  }))
  const chordFor = (beats: number) => ({ root: C, quality: 'maj', beats }) as const
  const repeated = (hands?: { rh: typeof melody; lh: [] }): Chart => ({
    key: keyNamed('C'),
    meter: '4/4',
    sections: [
      {
        systems: [
          [
            {
              beats: 4,
              chords: [chordFor(4)],
              repeatStart: true,
              barline: 'repeat',
              ...(hands ? { hands } : {}),
            },
          ],
        ],
      },
    ],
  })
  const onStaff = { staves: [{ clef: 'treble' as const, notes: melody }], hearTune: true }

  it.each([
    ['the piano', repeated({ rh: melody, lh: [] }), {}],
    ['a staff', repeated(), onStaff],
  ])('a note of %s kept for the second time is drawn, and heard only then', (_, chart, more) => {
    const plays = { tonic: C, pattern: SILENT, ...more }
    const written = arrange(chart, plays).notes.filter((n) => n.midi === 77)
    expect(written.map((n) => n.silent)).toEqual([true])
    const played = arrange(chart, { ...plays, unfold: true }).notes.filter((n) => n.midi === 77)
    expect(played.map((n) => [n.startTick / TICKS_PER_BEAT, n.silent])).toEqual([[7, undefined]])
  })

  it('a pickup keeps its own beat of the accompaniment every time', () => {
    const chart: Chart = {
      key: keyNamed('C'),
      meter: '4/4',
      sections: [
        {
          systems: [
            [
              { beats: 1, chords: [chordFor(1)], repeatStart: true },
              { beats: 4, chords: [chordFor(4)] },
              { beats: 3, chords: [chordFor(3)], barline: 'repeat' },
            ],
          ],
        },
      ],
    }
    const { notes } = arrange(chart, { tonic: C, pattern: WALK, unfold: true })
    const at = (beat: number) => notes.find((n) => n.startTick === beat * TICKS_PER_BEAT)?.midi
    expect(at(8)).toBe(at(0))
    expect(at(8)).not.toBe(at(9))
  })

  it('a hand that plays the tune leaves rhythm slashes and muted notes out', () => {
    const TUNE: TunePattern = {
      id: 'tune',
      rh: { kind: 'tune', use: 'double', withoutTune: { kind: 'events', events: [] } },
      lh: { kind: 'events', events: [] },
      withoutTune: SILENT,
    }
    const notes = melody.map((n, at) => ({
      ...n,
      marks: at === 0 ? { slash: 'rhythm' as const } : at === 1 ? { mute: true as const } : {},
      ...(at === 2 ? { voice: 2 as const } : {}),
    }))
    const played = arrange(repeated(), {
      tonic: C,
      pattern: TUNE,
      staves: [{ clef: 'treble', notes }],
    }).notes.filter((n) => n.hand === 'rh')
    expect(played.map((n) => [n.midi, n.voice])).toEqual([
      [76, 2],
      [77, undefined],
    ])
  })

  it('a left hand kept under a low tune stays on the piano', () => {
    const tune: TunePattern = {
      id: 'low',
      rh: { kind: 'tune', use: 'double', withoutTune: { kind: 'events', events: [] } },
      lh: PLAIN.lh,
      withoutTune: SILENT,
    }
    const low = melody.map((n) => ({ ...n, midi: PIANO.from }))
    const { notes } = arrange(repeated(), {
      tonic: C,
      pattern: tune,
      staves: [{ clef: 'bass', notes: low }],
    })
    const left = notes.filter((n) => n.hand === 'lh').map((n) => n.midi)
    expect(left.length).toBeGreaterThan(0)
    expect(Math.min(...left)).toBeGreaterThanOrEqual(PIANO.from)
  })
})

it.each([
  ['C', 'Dm7 G7', 'D2 F2 A2 F#1 G1'],
  ['C', 'Em7 A7', 'E2 G2 B2 G#1 A1'],
  ['C', 'C F', 'C2 E2 G2 E2 F2'],
  ['F', 'C7 F', 'C2 E2 G2 E2 F2'],
  ['E♭', 'Fm7 B♭7', 'F2 A♭2 C3 A1 B♭1'],
  ['D♭', 'A♭7 D♭', 'A♭1 C2 E♭2 C2 D♭2'],
  ['C', 'C G/B', 'C2 E2 G2 A#1 B1'],
])('a walking bass in %s over %s steps up into the next chord: %s', (key, symbols, walked) => {
  const chords = symbols.split(' ').map((symbol) => chordNamed(symbol, 4))
  const chart: Chart = {
    key: keyNamed(key),
    meter: '4/4',
    sections: [{ systems: [chords.map((chord) => ({ beats: 4, chords: [chord] }))] }],
  }
  const { notes } = arrange(chart, {
    tonic: keyNamed(key).tonic,
    pattern: patternOf({ lh: '0/4 L1, 4/4 L3, 8/4 L5, 12/4 A' }),
  })
  expect(notes.slice(0, 5).map(pitchName).join(' ')).toBe(walked)
})

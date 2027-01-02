import { describe, expect, it } from 'vitest'
import { TICKS_PER_BEAT, type PlacedSpan } from '@piano/music'
import { arrange } from './arrange'
import { chordNamed, keyNamed, noteAt, patternOf, soundOf } from './testing'
import type { Chart, ChartBar, PlacedNote } from './types'

const C = keyNamed('C')
const TIE_IN = { tieIn: true } as const

const ENDINGS: readonly Omit<ChartBar, 'chords'>[] = [
  { beats: 4 },
  { beats: 4, ending: 1, barline: 'repeat' },
  { beats: 4, ending: 2 },
  { beats: 4 },
]

type OnPart = 'hand' | 'staff'

function unfolded(
  on: OnPart,
  bars: readonly (readonly PlacedNote[])[],
  ties: readonly (readonly [number, number])[] = [],
) {
  const spans = ties.map(([from, to]) => ({
    kind: 'tie' as const,
    from: from * TICKS_PER_BEAT,
    to: to * TICKS_PER_BEAT,
  }))
  const chart: Chart = {
    key: C,
    meter: '4/4',
    sections: [
      {
        systems: [
          ENDINGS.map((bar, i) => ({
            ...bar,
            chords: [],
            ...(on === 'hand' ? { hands: { rh: bars[i] ?? [], lh: [] } } : {}),
          })),
        ],
      },
    ],
    ...(on === 'hand' ? { spans: spans.map((span): PlacedSpan => ({ ...span, hand: 'rh' })) } : {}),
  }
  const notes = bars.flatMap((bar, i) =>
    bar.map((n) => ({ ...n, startTick: n.startTick + i * 4 * TICKS_PER_BEAT })),
  )
  return arrange(chart, {
    tonic: C.tonic,
    pattern: patternOf(),
    unfold: true,
    ...(on === 'staff' ? { staves: [{ clef: 'treble', notes, spans }], hearTune: true } : {}),
  }).notes.map(soundOf)
}

describe.each<[OnPart]>([['hand'], ['staff']])('a note held into an ending, on a %s', (on) => {
  it('stops at the barline where the music jumps to the other ending', () => {
    expect(unfolded(on, [[noteAt('C5', 0, 8)], [], [noteAt('D5', 0, 2)]])).toEqual([
      'C5 0+8',
      'C5 8+4',
      'D5 12+2',
    ])
  })

  it('goes on where the other ending ties it in', () => {
    expect(unfolded(on, [[noteAt('C5', 0, 8)], [], [noteAt('C5', 0, 2, TIE_IN)]])).toEqual([
      'C5 0+8',
      'C5 8+6',
    ])
  })

  it('goes on through the ties after it', () => {
    const bars = [
      [noteAt('C5', 0, 4)],
      [noteAt('C5', 0, 4)],
      [noteAt('C5', 0, 4, TIE_IN)],
      [noteAt('C5', 0, 1)],
    ]
    const ties = [
      [0, 4],
      [8, 12],
    ] as const
    expect(unfolded(on, bars, ties)).toEqual(['C5 0+4', 'C5 4+4 held', 'C5 8+8', 'C5 16+1 held'])
  })

  it('is struck in the other ending where only the first is tied', () => {
    const bar = [noteAt('C5', 0, 4)]
    expect(unfolded(on, [bar, bar, bar], [[0, 4]])).toEqual([
      'C5 0+4',
      'C5 4+4 held',
      'C5 8+4',
      'C5 12+4',
    ])
  })
})

it('a pickup after a repeat sign inside a bar plays its own beat of the pattern', () => {
  const bar = (beats: number, more: Partial<ChartBar> = {}): ChartBar => ({
    beats,
    chords: [chordNamed('C', beats)],
    ...more,
  })
  const chart: Chart = {
    key: C,
    meter: '3/4',
    sections: [
      {
        systems: [
          [
            bar(1, { repeatStart: true }),
            bar(3),
            bar(2, { barline: 'repeat' }),
            bar(1, { repeatStart: true }),
            bar(3),
            bar(2, { barline: 'repeat' }),
          ],
        ],
      },
    ],
  }
  const pattern = patternOf({ rh: '4/4 C, 8/4 C', lh: '0/4 1' })
  const { bars, notes } = arrange(chart, { tonic: C.tonic, pattern, unfold: true })
  const handsIn = bars.map(({ startTick, beats }) =>
    notes
      .filter((n) => n.startTick >= startTick && n.startTick < startTick + beats * TICKS_PER_BEAT)
      .map((n) => n.hand)
      .filter((hand, i, all) => all.indexOf(hand) === i)
      .join(' '),
  )
  const once = ['rh', 'lh rh', 'lh rh']
  expect(handsIn).toEqual([...once, ...once, ...once, ...once])
})

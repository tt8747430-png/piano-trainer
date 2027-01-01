import { expect, it } from 'vitest'
import {
  beatsPerBar,
  midi,
  note,
  TICKS_PER_BEAT,
  type BarMarks,
  type Meter,
  type NoteMarks,
} from '@piano/music'
import { keyNamed } from '@piano/music/testing'
import { notate } from './notate'

interface Silent {
  readonly key?: string
  readonly meter?: Meter
  readonly bar?: BarMarks
  readonly onRest?: NoteMarks
}

function drawn(bars: readonly Silent[]) {
  const opens = bars.map((_, at) =>
    bars
      .slice(0, at)
      .reduce((sum, { meter }) => sum + beatsPerBar(meter ?? '5/8') * TICKS_PER_BEAT, 0),
  )
  const { measures } = notate(
    {
      key: keyNamed('C'),
      meter: '5/8',
      bars: bars.map(({ key, meter, bar }, at) => ({
        ...bar,
        startTick: opens[at] ?? 0,
        beats: beatsPerBar(meter ?? '5/8'),
        ...(key ? { key: keyNamed(key) } : {}),
        ...(meter ? { meter } : {}),
      })),
      rests: bars.flatMap(({ onRest }, at) =>
        onRest
          ? [
              {
                startTick: opens[at] ?? 0,
                durationTicks: 2.5 * TICKS_PER_BEAT,
                hand: 'rh' as const,
                marks: onRest,
              },
            ]
          : [],
      ),
      notes: [
        {
          midi: midi(72),
          spelled: note('C'),
          hand: 'rh',
          startTick: 0,
          durationTicks: 1.5 * TICKS_PER_BEAT,
        },
      ],
      chords: [],
    },
    { multiRests: true },
  )
  return measures.map((measure) => measure.drawn ?? '-').join(' ')
}

it.each<[string, readonly Silent[], string]>([
  ['in one key and time', [{}, {}, {}, {}], '- rest restOn restOn'],
  [
    'in the new key after a key change',
    [{}, {}, {}, { key: 'D' }, { key: 'D' }, { key: 'D' }],
    '- rest restOn rest restOn restOn',
  ],
  [
    'on both sides of a new time signature with the same count',
    [{}, {}, {}, { meter: '2+3/8' }, { meter: '2+3/8' }],
    '- rest restOn rest restOn',
  ],
  [
    'up to a bar with a dynamic on its rest',
    [{}, {}, {}, { onRest: { dynamic: 'p' } }, {}, {}],
    '- rest restOn - rest restOn',
  ],
  [
    'up to a bar with a tempo change inside',
    [{}, {}, {}, { bar: { tempoChanges: [{ tempo: 60, at: TICKS_PER_BEAT }] } }, {}, {}],
    '- rest restOn - rest restOn',
  ],
  [
    'up to a bar with a barline inside',
    [{}, {}, {}, { bar: { midBarlines: [{ at: TICKS_PER_BEAT, barline: 'dashed' }] } }, {}, {}],
    '- rest restOn - rest restOn',
  ],
  [
    'up to a bar numbered anew',
    [{}, {}, {}, { bar: { numberFrom: 20 } }, {}],
    '- rest restOn rest restOn',
  ],
])('empty bars join into one rest %s', (_, bars, expected) => {
  expect(drawn(bars)).toBe(expected)
})

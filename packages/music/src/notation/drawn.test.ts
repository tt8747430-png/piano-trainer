import { expect, it } from 'vitest'
import { beatsPerBar, midi, note, TICKS_PER_BEAT, type Meter } from '@piano/music'
import { keyNamed } from '@piano/music/testing'
import { notate } from './notate'

interface Silent {
  readonly key?: string
  readonly meter?: Meter
}

function drawn(bars: readonly Silent[]) {
  let startTick = 0
  const { measures } = notate(
    {
      key: keyNamed('C'),
      meter: '5/8',
      bars: bars.map(({ key, meter }) => {
        const beats = beatsPerBar(meter ?? '5/8')
        const bar = {
          startTick,
          beats,
          ...(key ? { key: keyNamed(key) } : {}),
          ...(meter ? { meter } : {}),
        }
        startTick += beats * TICKS_PER_BEAT
        return bar
      }),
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
])('empty bars join into one rest %s', (_, bars, expected) => {
  expect(drawn(bars)).toBe(expected)
})

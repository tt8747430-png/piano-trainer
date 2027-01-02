import { expect, it } from 'vitest'
import { midi } from '@piano/music'
import { takeSoundsFrom } from './sounds'
import type { PedalPress, Take } from './types'

const C = 48
const G = 55

const recorded = (
  notes: readonly (readonly [number, number, number])[],
  pedals: readonly PedalPress[],
): Take => ({
  id: 'take-1',
  pieceId: 'song-1',
  made: 0,
  tempo: 60,
  meter: '4/4',
  fromBar: 1,
  length: 4000,
  bars: [0, 4000],
  notes: notes.map(([key, at, held]) => ({ midi: midi(key), at, held, velocity: 80 })),
  pedals,
})

const ends = (take: Take) =>
  takeSoundsFrom(take, 0).map(({ midi, at, duration }) => [
    midi,
    Math.round((at + duration) * 1000),
  ])

it.each([
  {
    is: 'a key with no pedal stops when it is let go',
    notes: [[C, 0, 500]],
    pedals: [],
    stops: [[C, 500]],
  },
  {
    is: 'the sustain pedal holds a key until it lifts or the key is struck again',
    notes: [
      [C, 0, 500],
      [C, 1000, 200],
    ],
    pedals: [{ pedal: 'sustain', down: 100, up: 2000 }],
    stops: [
      [C, 1000],
      [C, 2000],
    ],
  },
  {
    is: 'the middle pedal holds a caught key struck again, and no other',
    notes: [
      [C, 0, 800],
      [C, 1000, 200],
      [G, 1000, 200],
    ],
    pedals: [{ pedal: 'sostenuto', down: 500, up: 2000 }],
    stops: [
      [C, 1000],
      [C, 2000],
      [G, 1200],
    ],
  },
  {
    is: 'the middle pedal also catches what the sustain pedal holds',
    notes: [[C, 0, 300]],
    pedals: [
      { pedal: 'sustain', down: 100, up: 1000 },
      { pedal: 'sostenuto', down: 500, up: 2000 },
    ],
    stops: [[C, 2000]],
  },
  {
    is: 'a middle pedal down before the first key catches nothing',
    notes: [[C, 0, 300]],
    pedals: [{ pedal: 'sostenuto', down: 0, up: 2000 }],
    stops: [[C, 300]],
  },
  {
    is: 'a key written twice at once sounds once, as long as the longer',
    notes: [
      [C, 0, 500],
      [C, 0, 200],
    ],
    pedals: [],
    stops: [[C, 500]],
  },
] as const)('plays a recording as it sounded: $is', ({ notes, pedals, stops }) => {
  expect(ends(recorded(notes, pedals))).toEqual(stops)
})

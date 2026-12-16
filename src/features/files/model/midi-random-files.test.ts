import fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { readDraft } from '@/entities/piece'
import { midi } from '@/shared/lib/music'
import { MIDI_DIVISION, noteEvents, standardMidiFile } from '@/shared/lib/standard-midi-file'
import { readSong } from '../testing/read-song'
import { MIDI_QUANTIZE, songOfMidi } from './song-of-midi'

// Random MIDI files, written here note by note, then read by the app. What each note should become
// is worked out from the file the test wrote.

const RUNS = Number(import.meta.env.RUNS ?? 150)
const SIXTEENTH = MIDI_DIVISION / 4
const QUARTER = 10_080

interface Played {
  readonly key: number
  readonly at: number
  readonly sixteenths: number
}

const METERS = [
  [4, 4],
  [3, 4],
  [2, 4],
  [6, 8],
] as const
type Meter = (typeof METERS)[number]
const compound = ([count, unit]: Meter) => unit === 8 && count % 3 === 0

// One part: notes on the sixteenth grid, the same key never sounding twice at once.
const partArb = fc
  .array(
    fc.record({
      key: fc.integer({ min: 21, max: 108 }),
      at: fc.integer({ min: 0, max: 63 }),
      sixteenths: fc.integer({ min: 1, max: 16 }),
    }),
    { minLength: 1, maxLength: 24 },
  )
  .map((notes) =>
    notes.filter(
      (n, i) =>
        !notes
          .slice(0, i)
          .some(
            (other) =>
              other.key === n.key &&
              other.at < n.at + n.sixteenths &&
              n.at < other.at + other.sixteenths,
          ),
    ),
  )

const fileArb = fc.record({
  parts: fc.array(partArb, { minLength: 1, maxLength: 4 }),
  meter: fc.constantFrom(...METERS),
})

const midiFile = (parts: readonly (readonly Played[])[], meter: Meter) =>
  standardMidiFile(
    parts.map((notes, i) => ({
      events: [
        { kind: 'name' as const, text: `Part ${i + 1}`, tick: 0 },
        ...(i === 0
          ? [{ kind: 'time' as const, count: meter[0], unit: meter[1], click: 24, tick: 0 }]
          : []),
        ...noteEvents(
          notes.map((n) => ({
            key: n.key,
            on: n.at * SIXTEENTH,
            off: (n.at + n.sixteenths) * SIXTEENTH,
            velocity: 80,
          })),
          i,
        ),
      ],
      end: Math.max(0, ...notes.map((n) => (n.at + n.sixteenths) * SIXTEENTH)),
    })),
  )

// The app counts in beats: a quarter, or a dotted quarter in compound time.
const expected = (parts: readonly (readonly Played[])[], meter: Meter) => {
  const sixteenth = compound(meter) ? QUARTER / 6 : QUARTER / 4
  return parts
    .flat()
    .map((n) => `${n.at * sixteenth} ${n.sixteenths * sixteenth} ${n.key}`)
    .sort()
}

const imported = (bytes: Uint8Array, quantize: (typeof MIDI_QUANTIZE)[number]) => {
  const read = readSong(songOfMidi(bytes, 'random.mid', { split: midi(60), quantize }))
  const draft = readDraft(read.song.music)
  return {
    leftOut: read.leftOut,
    notes: [...draft.hands.rh, ...draft.hands.lh, ...draft.staves.flatMap((s) => s.notes)]
      .map((n) => `${n.startTick} ${n.durationTicks} ${n.midi}`)
      .sort(),
  }
}

describe('any MIDI file an import is given', () => {
  it('keeps every note on the sixteenth grid: its key, start and length', () => {
    fc.assert(
      fc.property(fileArb, ({ parts, meter }) => {
        const { leftOut, notes } = imported(midiFile(parts, meter), '16')
        expect(leftOut).toEqual({})
        expect(notes).toEqual(expected(parts, meter))
      }),
      { numRuns: RUNS },
    )
  }, 600_000)

  it('finds the grid by itself when every note is on it', () => {
    fc.assert(
      fc.property(fileArb, ({ parts, meter }) => {
        expect(imported(midiFile(parts, meter), 'auto').notes).toEqual(expected(parts, meter))
      }),
      { numRuns: RUNS },
    )
  }, 600_000)
})

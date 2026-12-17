import { describe, expect, it } from 'vitest'
import { MIDI_DIVISION, noteEvents, standardMidiFile } from '@/shared/lib/standard-midi-file'
import { importLosses } from './import-check'

const QUARTER = MIDI_DIVISION

const scale = standardMidiFile([
  {
    events: [
      { kind: 'time', count: 4, unit: 4, click: 24, tick: 0 },
      ...noteEvents(
        [60, 62, 64, 65, 67, 69, 71, 72].map((key, i) => ({
          key,
          on: i * QUARTER,
          off: (i + 1) * QUARTER,
          velocity: 80,
        })),
        0,
      ),
    ],
    end: 8 * QUARTER,
  },
])

const SIXTEENTH = QUARTER / 4
const notes = (list: readonly [number, number, number][]) =>
  standardMidiFile([
    {
      events: [
        { kind: 'time', count: 4, unit: 4, click: 24, tick: 0 },
        ...noteEvents(
          list.map(([key, on, sixteenths]) => ({
            key,
            on: on * SIXTEENTH,
            off: (on + sixteenths) * SIXTEENTH,
            velocity: 80,
          })),
          0,
        ),
      ],
      end: 32 * SIXTEENTH,
    },
  ])

const overTheBarLine = notes([
  [67, 0, 4],
  [71, 0, 4],
  [62, 4, 1],
  [65, 5, 1],
  [67, 8, 4],
  [65, 13, 4],
  [69, 13, 4],
  [77, 13, 4],
  [67, 16, 4],
  [71, 16, 4],
  [79, 16, 4],
  [74, 20, 4],
  [77, 24, 8],
])

const EIGHTH = QUARTER / 2
const twoTracks = (
  meter: readonly [number, number],
  tracks: readonly (readonly [number, number, number][])[],
) =>
  standardMidiFile(
    tracks.map((list, i) => ({
      events: [
        ...(i === 0
          ? [{ kind: 'time' as const, count: meter[0], unit: meter[1], click: 24, tick: 0 }]
          : []),
        ...noteEvents(
          list.map(([key, on, eighths]) => ({
            key,
            on: on * EIGHTH,
            off: (on + eighths) * EIGHTH,
            velocity: 80,
          })),
          i,
        ),
      ],
      end: Math.max(...list.map(([, on, eighths]) => (on + eighths) * EIGHTH)),
    })),
  )

describe('importLosses', () => {
  it('checks a MIDI file: it imports and its export plays the same notes', async () => {
    expect(await importLosses(scale, 'scale.mid')).toEqual([])
  })

  it('keeps a note held over the bar line from the middle of a 12/8 bar', async () => {
    const held = twoTracks(
      [12, 8],
      [
        [[64, 828, 9]],
        [
          [69, 528, 12],
          [59, 534, 15],
        ],
      ],
    )
    expect(await importLosses(held, 'held.mid')).toEqual([])
  })

  it('keeps a tempo change in a score of three voices, none of them piano', async () => {
    const voices = [72, 64, 48].map((key, i) => ({
      events: [
        ...(i === 0
          ? [
              { kind: 'time' as const, count: 4, unit: 4, click: 24, tick: 0 },
              { kind: 'tempo' as const, quarters: 100, tick: 0 },
              { kind: 'tempo' as const, quarters: 60, tick: 4 * QUARTER },
            ]
          : []),
        ...noteEvents(
          Array.from({ length: 8 }, (_, beat) => ({
            key,
            on: beat * QUARTER,
            off: (beat + 1) * QUARTER,
            velocity: 80,
          })),
          i,
        ),
      ],
      end: 8 * QUARTER,
    }))
    expect(await importLosses(standardMidiFile(voices), 'choir.mid')).toEqual([])
  })

  it('keeps a chord tied over the bar line beside the next bar’s first chord', async () => {
    expect(await importLosses(overTheBarLine, 'over.mid')).toEqual([])
  })
})

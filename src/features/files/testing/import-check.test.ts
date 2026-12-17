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

describe('importLosses', () => {
  it('checks a MIDI file: it imports and its export plays the same notes', async () => {
    expect(await importLosses(scale, 'scale.mid')).toEqual([])
  })

  it('keeps a chord tied over the bar line beside the next bar’s first chord', async () => {
    expect(await importLosses(overTheBarLine, 'over.mid')).toEqual([])
  })
})

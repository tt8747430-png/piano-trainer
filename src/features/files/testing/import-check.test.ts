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

describe('importLosses', () => {
  it('checks a MIDI file: it imports and its export plays the same notes', async () => {
    expect(await importLosses(scale, 'scale.mid')).toEqual([])
  })
})

import { describe, expect, it } from 'vitest'
import { readDraft } from '@/features/edit-score'
import { MIDI_DIVISION, noteEvents, standardMidiFile } from '@/shared/lib/standard-midi-file'
import { songOfMidi } from './song-of-midi'

const QUARTER = MIDI_DIVISION

function track(name: string, notes: readonly [number, number, number, number][], channel: number) {
  const events = noteEvents(
    notes.map(([key, on, off, velocity]) => ({ key, on, off, velocity })),
    channel,
  )
  return {
    events: [{ kind: 'name' as const, text: name, tick: 0 }, ...events],
    end: Math.max(...notes.map(([, , off]) => off)),
  }
}

describe('a MIDI import keeps every note', () => {
  const choir = track(
    'Soprano and Alto',
    [
      [72, 0, QUARTER, 90],
      [67, 0, QUARTER, 90],
      [74, QUARTER, 2 * QUARTER, 90],
      [65, QUARTER, 3 * QUARTER, 90],
      [76, 2 * QUARTER, 2 * QUARTER + 8, 4],
      [77, 3 * QUARTER, 4 * QUARTER, 90],
    ],
    0,
  )
  const piano = track('Piano', [[48, 0, 4 * QUARTER, 80]], 1)
  const read = songOfMidi(standardMidiFile([choir, piano]), 'choir.mid')
  const draft = readDraft(read.song.music)

  it('reports nothing left out', () => {
    expect(read.leftOut).toEqual({})
  })

  it('keeps a staff’s chords, overlaps and its shortest, softest note', () => {
    const keys = draft.staves.flatMap((staff) => staff.notes.map((n) => n.midi)).sort()
    expect(keys).toEqual([65, 67, 72, 74, 76, 77])
  })
})

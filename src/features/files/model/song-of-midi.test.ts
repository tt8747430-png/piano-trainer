import { describe, expect, it } from 'vitest'
import { readDraft } from '@/features/edit-score'
import { MIDI_DIVISION, noteEvents, standardMidiFile } from '@/shared/lib/standard-midi-file'
import { songOfMidi } from './song-of-midi'

const MIDI_QUARTER = MIDI_DIVISION
const QUARTER = 10_080

type Played = readonly [key: number, on: number, off: number, velocity: number]

function track(name: string, notes: readonly Played[], channel: number) {
  const events = noteEvents(
    notes.map(([key, on, off, velocity]) => ({ key, on, off, velocity })),
    channel,
  )
  return {
    events: [{ kind: 'name' as const, text: name, tick: 0 }, ...events],
    end: Math.max(...notes.map(([, , off]) => off)),
  }
}

function imported(...tracks: ReturnType<typeof track>[]) {
  const read = songOfMidi(standardMidiFile(tracks), 'song.mid')
  const draft = readDraft(read.song.music)
  const notes = [
    ...draft.staves.flatMap((staff) => staff.notes),
    ...draft.hands.rh,
    ...draft.hands.lh,
  ]
  return { leftOut: read.leftOut, notes }
}

describe('a MIDI import', () => {
  it('keeps a choir track’s chord, overlapping notes and every onset', () => {
    const { leftOut, notes } = imported(
      track(
        'Soprano and Alto',
        [
          [72, 0, MIDI_QUARTER, 90],
          [67, 0, MIDI_QUARTER, 90],
          [74, MIDI_QUARTER, 2 * MIDI_QUARTER, 90],
          [65, MIDI_QUARTER, 3 * MIDI_QUARTER, 90],
          [77, 3 * MIDI_QUARTER, 4 * MIDI_QUARTER, 90],
        ],
        0,
      ),
    )

    expect(leftOut).toEqual({})
    expect(notes.map((n) => [n.midi, n.startTick, n.durationTicks]).sort()).toEqual(
      [
        [67, 0, QUARTER],
        [72, 0, QUARTER],
        [74, QUARTER, QUARTER],
        [65, QUARTER, 2 * QUARTER],
        [77, 3 * QUARTER, QUARTER],
      ].sort(),
    )
  })

  it('keeps a note far shorter and softer than the rest', () => {
    const { notes } = imported(
      track(
        'Melody',
        [
          [72, 0, MIDI_QUARTER, 90],
          [76, MIDI_QUARTER, MIDI_QUARTER + 8, 4],
        ],
        0,
      ),
    )

    expect(notes.map((n) => [n.midi, n.startTick])).toContainEqual([76, QUARTER])
  })

  it('keeps every track: a piano track beside a choir track', () => {
    const { leftOut, notes } = imported(
      track('Soprano', [[72, 0, 4 * MIDI_QUARTER, 90]], 0),
      track('Piano', [[48, 0, 4 * MIDI_QUARTER, 80]], 1),
    )

    expect(leftOut).toEqual({})
    expect(notes.map((n) => [n.midi, n.startTick, n.durationTicks]).sort()).toEqual(
      [
        [48, 0, 4 * QUARTER],
        [72, 0, 4 * QUARTER],
      ].sort(),
    )
  })
})

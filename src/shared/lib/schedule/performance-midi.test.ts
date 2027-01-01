import { expect, it } from 'vitest'
import { C_MAJOR, midi, parseNoteInOctave, TICKS_PER_BEAT, type NoteMarks } from '@piano/music'
import type { Performance, PerformanceNote } from '@piano/music/arrangement'
import { readMidiFile } from '@/shared/lib/read-midi-file'
import { performanceMidi } from './performance-midi'

const note = (key: number, beat: number, marks: NoteMarks = {}): PerformanceNote => ({
  midi: midi(key),
  spelled: parseNoteInOctave('C4')?.note ?? C_MAJOR.tonic,
  hand: 'rh',
  startTick: beat * TICKS_PER_BEAT,
  durationTicks: TICKS_PER_BEAT,
  velocity: 0.7,
  marks,
})

it('leaves out of the MIDI file what the player does not sound: a slash and a muted note', () => {
  const performance: Performance = {
    key: C_MAJOR,
    meter: '4/4',
    totalTicks: 4 * TICKS_PER_BEAT,
    bars: [{ startTick: 0, beats: 4, section: 0, system: 0, chords: [] }],
    chords: [],
    notes: [note(60, 0), note(62, 1, { mute: true }), note(64, 2, { slash: 'rhythm' })],
    beatGroups: [],
    pedal: [],
  }
  const file = readMidiFile(
    performanceMidi(performance, {
      tempo: 100,
      title: 'Muted',
      names: { staff: String, rh: 'Right', lh: 'Left' },
    }),
  )
  expect(file.parts.flatMap((part) => part.notes.map((each) => each.key))).toEqual([60])
})

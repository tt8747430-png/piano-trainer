import { describe, expect, it } from 'vitest'
import { catalogPatterns } from '@/entities/pattern'
import { arrangePiece, ownChoice, readDraft, type Piece } from '@/entities/piece'
import { keySymbol } from '@piano/music'
import { performanceMidi } from '@/shared/lib/schedule'
import { MIDI_DIVISION, noteEvents, standardMidiFile } from '@/shared/lib/standard-midi-file'
import { readSong } from '../testing/read-song'
import { readMidiFile } from '@/shared/lib/read-midi-file'
import { songOfMidi } from './song-of-midi'

const PIECE: Piece = {
  id: 'keys',
  kind: 'song',
  title: 'Keys',
  key: 'Eb',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} Eb Ab', '{chorus} {key=E} E A'],
  staves: [{ notes: 'G4/4 | Ab4/4 | G#4/4 | A4/4' }],
}

describe('key signatures in MIDI', () => {
  it('writes the key and each key change, and reads them back at the same bars', () => {
    const midi = performanceMidi(arrangePiece(PIECE, ownChoice(PIECE), catalogPatterns), {
      tempo: 80,
      title: 'Keys',
      names: { staff: () => 'Staff', rh: 'Right hand', lh: 'Left hand' },
    })
    const draft = readDraft(readSong(songOfMidi(readMidiFile(midi), 'keys.mid')).song.music)
    const bars = draft.sections.flatMap((section) => section.systems.flat())
    expect(keySymbol(draft.key)).toBe('E♭')
    expect(
      bars.flatMap((bar, i) => (bar.keyChange ? [[i, keySymbol(bar.keyChange)]] : [])),
    ).toEqual([[2, 'E']])
  })

  const signed = (keys: readonly number[], minor = false, name = 'song.mid') => {
    const bar = 4 * MIDI_DIVISION
    const notes = keys.map((key, at) => ({ key, on: at * bar, off: (at + 1) * bar, velocity: 80 }))
    const events = [{ kind: 'key' as const, fifths: 4, minor, tick: 0 }, ...noteEvents(notes, 0)]
    const file = standardMidiFile([{ events, end: keys.length * bar }])
    return keySymbol(readDraft(readSong(songOfMidi(readMidiFile(file), name)).song.music).key)
  }

  it('reads a minor piece as minor when the file calls every key major', () => {
    expect(signed([49, 56, 60, 49])).toBe('C#m')
    expect(signed([52, 59, 54, 57], false, 'Impromptu in C♯ Minor.mid')).toBe('C#m')
  })

  it('keeps a major piece major, and a minor key the file names', () => {
    expect(signed([52, 59, 63, 52])).toBe('E')
    expect(signed([52, 59, 63, 52], true)).toBe('C#m')
  })
})

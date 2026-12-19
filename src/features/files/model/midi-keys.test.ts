import { describe, expect, it } from 'vitest'
import { catalogPatterns } from '@/entities/pattern'
import { arrangePiece, ownChoice, readDraft, type Piece } from '@/entities/piece'
import { keySymbol } from '@/shared/lib/music'
import { performanceMidi } from '@/shared/lib/schedule'
import { readSong } from '../testing/read-song'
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
    const draft = readDraft(readSong(songOfMidi(midi, 'keys.mid')).song.music)
    const bars = draft.sections.flatMap((section) => section.systems.flat())
    expect(keySymbol(draft.key)).toBe('E♭')
    expect(
      bars.flatMap((bar, i) => (bar.keyChange ? [[i, keySymbol(bar.keyChange)]] : [])),
    ).toEqual([[2, 'E']])
  })
})

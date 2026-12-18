import { describe, expect, it } from 'vitest'
import { catalogPatterns } from '@/entities/pattern'
import { arrangePiece, ownChoice, readDraft, type Piece, type PieceMusic } from '@/entities/piece'
import { performanceMidi } from '@/shared/lib/schedule'
import { readSong } from '../testing/read-song'
import { musicXmlOf, type SongFileNames } from './music-xml-of'
import { songOfMidi } from './song-of-midi'
import { songOfMusicXml } from './song-of-music-xml'

const NAMES: SongFileNames = { title: 'Four', headings: [], staffNames: [], piano: 'Piano' }

const FOUR: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C'],
  hands: { rh: 'A5/2 G5/2 v2:E5/4@1 v3:C5/1@2 v4:G4/4@1', lh: 'C3/4' },
}

const voicesOf = (music: PieceMusic) =>
  readDraft(music)
    .hands.rh.map((n) => `${n.midi} ${n.startTick} ${n.voice ?? 1}`)
    .sort()

describe('voices 3 and 4', () => {
  it('writes them to MusicXML as voices 3 and 4, and reads them back', () => {
    const xml = musicXmlOf(FOUR, NAMES)
    const voices = [...xml.matchAll(/<voice>(\d)<\/voice>/g)].map(([, voice]) => voice)
    expect(new Set(voices)).toEqual(new Set(['1', '2', '3', '4', '5']))
    const again = readSong(songOfMusicXml(xml, 'again.musicxml')).song.music
    expect(voicesOf(again)).toEqual(voicesOf(FOUR))
  })

  it('plays every voice and writes each to MIDI', () => {
    const piece: Piece = { id: 'four', kind: 'song', title: 'Four', ...FOUR }
    const performance = arrangePiece(piece, ownChoice(piece), catalogPatterns)
    const keys = (notes: readonly { readonly midi: number }[]) =>
      [...new Set(notes.map((n) => n.midi))].sort((a, b) => a - b)
    expect(keys(performance.notes)).toEqual([48, 67, 72, 76, 79, 81])
    const midi = performanceMidi(performance, {
      tempo: 80,
      title: 'Four',
      names: { staff: () => 'Staff', rh: 'Right hand', lh: 'Left hand' },
    })
    const heard = readSong(songOfMidi(midi, 'four.mid')).song.music
    const draft = readDraft(heard)
    expect(keys([...draft.hands.rh, ...draft.hands.lh])).toEqual([48, 67, 72, 76, 79, 81])
  })
})

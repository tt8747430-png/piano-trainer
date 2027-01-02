import { describe, expect, it } from 'vitest'
import { catalogPatterns } from '@/entities/pattern'
import {
  arrangePiece,
  barsOf,
  ownChoice,
  readDraft,
  type Piece,
  type PieceMusic,
} from '@/entities/piece'
import { TICKS_PER_BEAT } from '@piano/music'
import { mscxToMusicXml, musicXmlToMscx } from '@/shared/lib/musicxml'
import { performanceMidi } from '@/shared/lib/schedule'
import { readSong } from '../testing/read-song'
import { musicXmlOf, type SongFileNames } from './music-xml-of'
import { readMidiFile } from '@/shared/lib/read-midi-file'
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
    const heard = readSong(songOfMidi(readMidiFile(midi), 'four.mid')).song.music
    const draft = readDraft(heard)
    expect(keys([...draft.hands.rh, ...draft.hands.lh])).toEqual([48, 67, 72, 76, 79, 81])
  })
})

const PIANO_BAR = (body: string) =>
  `<?xml version="1.0"?><score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list><part id="P1"><measure number="1"><attributes><divisions>480</divisions><time><beats>4</beats><beat-type>4</beat-type></time><staves>2</staves><clef number="1"><sign>G</sign><line>2</line></clef><clef number="2"><sign>F</sign><line>4</line></clef></attributes>${body}</measure></part></score-partwise>`

const noteXml = (
  step: string,
  octave: number,
  duration: number,
  type: string,
  voice: number,
  staff: number,
  tuplet = '',
) =>
  `<note><pitch><step>${step}</step><octave>${octave}</octave></pitch><duration>${duration}</duration><voice>${voice}</voice><type>${type}</type>${tuplet}<staff>${staff}</staff></note>`

const BACK = (duration: number) => `<backup><duration>${duration}</duration></backup>`

describe('a left-hand voice that crosses onto the upper staff', () => {
  const xml = PIANO_BAR(
    noteXml('F', 4, 1920, 'whole', 1, 1) +
      BACK(1920) +
      noteXml('D', 3, 960, 'half', 5, 2) +
      noteXml('F', 4, 960, 'half', 5, 1),
  )

  it('keeps a voice of its own while the upper voice sounds', () => {
    const { rh } = readDraft(readSong(songOfMusicXml(xml, 'cross.musicxml')).song.music).hands
    expect(rh.map((n) => [n.midi, n.voice ?? 1])).toEqual([
      [65, 1],
      [65, 2],
    ])
  })
})

describe('tuplets whose durations the file rounds', () => {
  const SEVEN =
    '<time-modification><actual-notes>7</actual-notes><normal-notes>4</normal-notes></time-modification>'
  const xml = PIANO_BAR(
    noteXml('C', 5, 1440, 'half', 1, 1).replace('</type>', '</type><dot/>') +
      Array.from({ length: 7 }, () => noteXml('D', 5, 69, '16th', 1, 1, SEVEN)).join('') +
      BACK(1923) +
      noteXml('C', 3, 1920, 'whole', 5, 2),
  )

  it('fill the bar exactly, and the next voice starts on the barline', () => {
    const draft = readDraft(readSong(songOfMusicXml(xml, 'seven.musicxml')).song.music)
    expect(draft.hands.lh.map((n) => [n.startTick, n.durationTicks])).toEqual([
      [0, 4 * TICKS_PER_BEAT],
    ])
    expect(barsOf(draft).map(({ bar }) => bar.ticks)).toEqual([4 * TICKS_PER_BEAT])
  })
})

describe('a second voice and our own saved data', () => {
  const PLAIN: PieceMusic = {
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: ['{verse} _ _'],
    hands: { rh: 'C5/1 D5/1 E5/1 F5/1 | C5/1 D5/1 E5/1 F5/1', lh: 'C3/4 | C3/4' },
  }
  const readAgain = (xml: string) => readSong(songOfMusicXml(xml, 'again.musicxml')).song.music

  it('keeps a voice another program added to our file', () => {
    const xml = musicXmlOf(PLAIN, NAMES)
    const whole = Number(/<divisions>(\d+)/.exec(xml)?.[1]) * 4
    const added = `<backup><duration>${whole}</duration></backup><note><pitch><step>A</step><octave>4</octave></pitch><duration>${whole}</duration><voice>2</voice><type>whole</type><staff>1</staff></note>`
    const at = xml.lastIndexOf('<backup>')
    const voices = voicesOf(readAgain(xml.slice(0, at) + added + xml.slice(at)))
    expect(voices.filter((voice) => voice.startsWith('69'))).toEqual([`69 ${4 * TICKS_PER_BEAT} 2`])
  })

  it('gives no voice to notes that only ring over each other', () => {
    const ringing = { ...PLAIN, hands: { rh: 'C5/4 E5/1@2 G5/2@3 | C5/1', lh: 'C3/4 | C3/4' } }
    expect(voicesOf(readAgain(musicXmlOf(ringing, NAMES)))).toEqual(voicesOf(ringing))
  })
})

it.each([
  ['the third beside the first', [1, 3], [1, 3]],
  ['the fourth beside the first', [1, 4], [1, 4]],
  ['voices numbered on from another staff', [5, 7], [1, 3]],
  ['numbers that run past four', [3, 5], [1, 3]],
  ['a lower staff’s only voice', [2], [1]],
  ['numbers that fall together', [1, 5], [1, 2]],
])('keeps a voice’s number on a staff of its own: %s', (_, numbers, expected) => {
  const bar = numbers
    .map(
      (voice, at) =>
        `<note><pitch><step>${'CEG'[at]}</step><octave>5</octave></pitch><duration>4</duration><voice>${voice}</voice><type>whole</type></note>`,
    )
    .join('<backup><duration>4</duration></backup>')
  const xml = `<score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Flute</part-name></score-part></part-list><part id="P1"><measure number="1"><attributes><divisions>1</divisions><time><beats>4</beats><beat-type>4</beat-type></time></attributes>${bar}</measure></part></score-partwise>`
  const { staves } = readDraft(readSong(songOfMusicXml(xml, 'flute.musicxml')).song.music)
  expect(staves[0]?.notes.map((n) => n.voice ?? 1).sort()).toEqual(expected)
})

it('keeps a second or third voice that is alone on its staff in our own files', () => {
  const alone: PieceMusic = {
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: ['{verse} C C'],
    staves: [{ notes: 'r/4 v2:C5/4@1 | r/4' }, { notes: 'r/4 v3:C4/4@1 | r/4' }],
    leadSheet: true,
  }
  const names = { ...NAMES, staffNames: ['Upper', 'Lower'] }
  const xml = musicXmlOf(alone, names)
  for (const file of [xml, mscxToMusicXml(musicXmlToMscx(xml))]) {
    const { staves } = readDraft(readSong(songOfMusicXml(file, 'again.musicxml')).song.music)
    expect(staves.map(({ notes }) => notes.map((n) => n.voice))).toEqual([[2], [3]])
  }
})

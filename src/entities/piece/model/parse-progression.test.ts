import { describe, expect, it } from 'vitest'
import { CHORD_SIZES, chordSymbol } from '@/shared/lib/music'
import { ContentError } from './content-error'
import { parseProgression } from './parse-progression'
import before from './romashki-before.fixture.json'
import type { DegreePiece, KeyText } from './types'

const chorus = (last: string) => [
  'i:2 iv:2 ♭VIIsus2:1 ♭VII(no7):1 ♭III:1 V/iv:1',
  `iv:2 i(no7)/3:2 ${last}`,
]

const romashki: DegreePiece = {
  id: 'romashki',
  kind: 'song',
  title: 'Ромашковые поля',
  key: 'Dm',
  meter: '4/4',
  tempo: 72,
  pattern: 'pop8',
  chordSize: { default: 'sevenths', choosable: true },
  progression: [
    {
      kind: 'verse',
      lines: [
        'i:4 iv:2 Vsus4:2 i:4',
        'iv(no7):2 ♭VIIsus4:2 v(no7):2 I(no7):2 I(no7)/3:2 iv(no7):2',
        '♭VIIsus4:1 ♭VII(no7):1 ♭III(no7):2 ♭VI(no7):2 iv(no7):2',
        'ii°(no9):4 Vsus4:2 V(no7):2',
      ],
    },
    { kind: 'chorus', lines: chorus('ii°(no9):2 Vsus4:1 V(no7):1') },
    { kind: 'chorus', last: true, lines: chorus('ii°(no9):1 V(no7):1 i6:2') },
  ],
}

const song = (progression: DegreePiece['progression'], key: KeyText = 'C'): DegreePiece => ({
  ...romashki,
  id: 'test',
  key,
  progression,
})

const symbols = (piece: DegreePiece) =>
  parseProgression(piece, 'sevenths').sections.map((section) =>
    section.lines.map((line) =>
      line.map((bar) =>
        bar.chords.map((chord) => `${chordSymbol(chord)}:${chord.beats}`).join(' '),
      ),
    ),
  )

describe('parseProgression', () => {
  it.each(CHORD_SIZES)(
    'reads romashki in numerals as the old degree tokens read it, at %s',
    (size) => {
      expect(parseProgression(romashki, size)).toStrictEqual(before[size])
    },
  )

  it('reads each section in its own key', () => {
    const walk = song([
      { kind: 'verse', lines: ['I:2 V7:2'] },
      { kind: 'verse', key: 'D', lines: ['I:2 V7:2'] },
      { kind: 'verse', key: 'Am', lines: ['i:2 V7:2'] },
    ])
    expect(symbols(walk)).toStrictEqual([[['Cmaj7:2 G7:2']], [['Dmaj7:2 A7:2']], [['Am7:2 E7:2']]])
    expect(parseProgression(walk, 'triads').sections.map((section) => section.key)).toStrictEqual([
      undefined,
      { tonic: { letter: 'D', accidental: 0 }, minor: false },
      { tonic: { letter: 'A', accidental: 0 }, minor: true },
    ])
  })

  it('carries a chord across the barline', () => {
    expect(symbols(song('I:6 IV:2'))).toStrictEqual([[['Cmaj7:4', 'Cmaj7:2 Fmaj7:2']]])
  })

  it.each([
    ['I', 'cannot read the chord "I"'],
    ['X:2', 'cannot read the chord "X:2"'],
    ['I:0', '"I:0" needs beats above 0 on whole ticks'],
  ])('names what it cannot read in "%s"', (line, problem) => {
    expect(() => parseProgression(song(line), 'triads')).toThrow(
      new ContentError('test', { chord: 1 }, problem),
    )
  })
})

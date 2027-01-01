import { describe, expect, it } from 'vitest'
import { catalogPatterns } from '@/entities/pattern'
import { arrangePiece, ownChoice, type Piece } from '@/entities/piece'
import { performanceMidi } from '@/shared/lib/schedule'

const PROGRAM_CHANGE = 0xc0
const CHURCH_ORGAN = 19
const FIRST_STAFF_CHANNEL = 2

const programs = (bytes: Uint8Array): [number, number][] =>
  [...bytes].flatMap((byte, i): [number, number][] =>
    (byte & 0xf0) === PROGRAM_CHANGE && bytes[i - 1] === 0 && (bytes[i + 1] ?? 128) < 128
      ? [[byte & 0x0f, bytes[i + 1] ?? 0]]
      : [],
  )

const midiOf = (piece: Piece) =>
  performanceMidi(arrangePiece(piece, ownChoice(piece), catalogPatterns), {
    tempo: 80,
    title: piece.title,
    names: { staff: () => 'Staff', rh: 'Right hand', lh: 'Left hand' },
  })

const song = (name: string): Piece => ({
  id: 'organ',
  kind: 'song',
  title: 'Organ',
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C F'],
  staves: [{ name, notes: 'C5/1 | F5/1 |' }],
})

describe('programs in MIDI', () => {
  it('gives an organ’s track the General MIDI Church Organ', () => {
    expect(programs(midiOf(song('Organ')))).toEqual([[FIRST_STAFF_CHANNEL, CHURCH_ORGAN]])
  })

  it('leaves the piano’s tracks on the default program', () => {
    expect(programs(midiOf(song('Flute')))).toEqual([])
  })

  it('writes an extra piano staff into the track of its hand', () => {
    const extra = { hand: 'rh', side: 'above', bars: [{ first: 0, last: 1 }] } as const
    const bytes = midiOf({
      ...song('Flute'),
      hands: { rh: 'C5/4 | C5/4', lh: 'C3/4 | C3/4' },
      staves: [{ extra, notes: 'E6/4 | F6/4 |' }],
    })
    const words = new TextDecoder('latin1').decode(bytes)
    expect(words).not.toContain('Staff')
    expect(words.match(/MTrk/g)).toHaveLength(3)
  })
})

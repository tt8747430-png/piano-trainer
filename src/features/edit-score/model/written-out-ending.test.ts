import { describe, expect, it } from 'vitest'
import { catalogPatterns } from '@/entities/pattern'
import {
  arrangePiece,
  ownChoice,
  readDraft,
  writeDraft,
  type Piece,
  type PieceMusic,
} from '@/entities/piece'
import { unrollRepeats } from './bars'

const music = (line: string): PieceMusic => ({
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: [line],
})
const song = (line: string): Piece => ({
  id: 'ending',
  title: 'Ending',
  kind: 'song',
  ...music(line),
})
const FINE = '{verse} C F Fine G C DC.Fine'
const playersBarline = (line: string) =>
  arrangePiece(song(line), ownChoice(song(line)), catalogPatterns, { unfold: true }).bars.at(-1)
    ?.barline
const editorsLine = (line: string) => writeDraft(unrollRepeats(readDraft(music(line)))).lines.at(-1)

describe('a piece with its repeats written out', () => {
  it('closes with a final barline after its last repeat, or at the Fine', () => {
    expect(playersBarline('{verse} C F :|')).toBe('final')
    expect(playersBarline(FINE)).toBe('final')
    expect(editorsLine('{verse} C F :|')).toMatch(/\|\.$/)
    expect(editorsLine(FINE)).toMatch(/\|\.$/)
  })

  it('stays open where the piece has no closing barline of its own', () => {
    expect(playersBarline('{verse} C F')).toBeUndefined()
  })
})

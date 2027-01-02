import { describe, expect, it } from 'vitest'
import { sheetToText, textToSheet, type ChordSheet } from '@piano/music/arrangement'
import { chartOf } from './chart'
import { chordTrackOf, sheetOfTrack } from './chord-track'
import type { ChartPiece } from './types'

const sheetOf = (text: string): ChordSheet => {
  const sheet = textToSheet(text)
  if (!sheet) throw new Error(`no sheet in ${text}`)
  return sheet
}

const TEXTS = [
  'C 4/4; verse: C | Am | F | G; chorus x2: F | G | C | C',
  'G 3/4; intro i1: G | D; verse x3 v2 mAB- fill: G D Em C; chorus v3 break e2: C:2 D:1 | G:6',
  'Bb 6/8; verse: Bb | Gm:3 F:3; bridge x2 v4 i2 mDC: Eb | F7',
  'F#m 12/8; verse: F#m | E/G# | D:6 E:6; outro e3: Bm7 | C#7sus4',
  'D 2/4; preChorus: D:1 A:1 | Bm:3; ending x4 m--C: G | A:4',
  'Eb 4/4; interlude: Ebmaj7 Cm7 Fm7 Bb7; solo x2 v2: Abmaj7:8; verse',
  'C 4/4; verse x8: C | F | G | Am | Dm | G7 | C6/9 | E7(#5,b9)',
  'Am 4/4; verse x2: Am7b5:1 D7b9:1 Gm6:1 C7alt:1',
  'C 4/4; verse x3; chorus: C',
]

describe('a chord sheet as a song’s chord track', () => {
  it.each(TEXTS)('writes %s as lines and reads it back', (text) => {
    const sheet = sheetOf(text)
    const track = chordTrackOf(sheet)
    if (!track) throw new Error('no track')
    const read = sheetOfTrack(track)
    expect(read && sheetToText(read)).toBe(sheetToText(sheet))
  })

  it.each(TEXTS)('writes %s as lines a song reads', (text) => {
    const track = chordTrackOf(sheetOf(text))
    if (!track) throw new Error('no track')
    const song: ChartPiece = {
      id: 'track',
      kind: 'song',
      title: 'Track',
      tempo: 90,
      pattern: 'r1',
      ...track,
    }
    expect(() => chartOf(song)).not.toThrow()
  })

  it('writes sections as marked lines with repeat barlines', () => {
    expect(
      chordTrackOf(sheetOf('G 3/4; verse x3 v2 mAB- fill: G | D:2 Em:1 | C | D | G; chorus: C')),
    ).toStrictEqual({
      key: 'G',
      meter: '3/4',
      lines: ['{verse v=2 m=AB- into=fill} |: G D@2-Em@1 C D', 'G :|x3', '{chorus} C'],
    })
  })

  it('writes an empty section as a bar of no chord', () => {
    expect(chordTrackOf(sheetOf('C 4/4; verse; chorus: C'))?.lines).toStrictEqual([
      '{verse} _',
      '{chorus} C',
    ])
  })

  it.each([
    [['{verse} C "words" G']],
    [['{verse n=2} C']],
    [['C G']],
    [['{verse} C Dm :|']],
    [['{verse} C@4']],
    [['{verse} Segno C']],
  ])('reads no chord track from lines a sheet cannot hold: %j', (lines) => {
    expect(sheetOfTrack({ key: 'C', meter: '4/4', lines })).toBeNull()
  })
})

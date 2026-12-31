import { describe, expect, it } from 'vitest'
import { hasWrittenStaves } from './chart'
import { withMusic, type PieceMusic } from './music'
import { withOwnAccompaniment } from './own-accompaniment'
import { writtenOriginal } from './selectors'
import type { ChartPiece } from './types'

const SONG: ChartPiece = {
  id: 'song',
  kind: 'song',
  title: 'Song',
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C F'],
  staves: [{ notes: 'C5/4 | F5/4' }],
}
const WRITTEN = writtenOriginal(SONG)

const playsItsOwn = (music: PieceMusic) =>
  !hasWrittenStaves(withMusic(SONG, withOwnAccompaniment(SONG, music)))

describe('a song edited without touching its music', () => {
  it('keeps the accompaniment built from its chords, so its levels stay', () => {
    expect(hasWrittenStaves(withMusic(SONG, WRITTEN))).toBe(true)
    const edited = { ...WRITTEN, tempo: 96, layouts: { score: { chordDiagrams: 'list' } } } as const
    expect(playsItsOwn(edited)).toBe(true)
    expect(withOwnAccompaniment(SONG, edited)).toMatchObject({
      tempo: 96,
      layouts: edited.layouts,
      lines: SONG.lines,
    })
  })

  it.each<[string, Partial<PieceMusic>]>([
    ['a note of the left hand', { hands: { ...WRITTEN.hands, lh: 'C3/4 | F2/4' } }],
    ['a chord', { lines: ['{verse} C G'] }],
    ['the tune', { staves: [{ notes: 'C5/4 | A5/4' }] }],
    ['the key', { key: 'D' }],
  ])('plays the written notes once %s changed', (_, change) => {
    expect(playsItsOwn({ ...WRITTEN, ...change })).toBe(false)
  })
})

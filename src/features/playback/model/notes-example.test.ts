import { describe, expect, it } from 'vitest'
import { C_MAJOR } from '@/shared/lib/music'
import { writtenLine } from './example-sounds'
import { rowsOf } from './notes-example'

const written = (notes: string) =>
  writtenLine({ notes, bass: undefined, clef: 'treble', meter: '4/4', key: C_MAJOR })

describe('the rows of a written line', () => {
  it('gives a rest the room of a note', () => {
    const rests = written('r/4 C4 D4 E4 r/4 E4 F4 G4 r/4 G4 F4 E4 C4/2. r/4')
    expect(rowsOf(rests, 10)).toEqual([
      { from: 0, to: 2, fills: true },
      { from: 2, to: 4, fills: true },
    ])
  })

  it('counts no rest under a held note', () => {
    expect(rowsOf(written('C4/1 D4/1 E4/1 F4/1'), 4)).toEqual([{ from: 0, to: 4, fills: false }])
  })

  it('leaves a last row short when it is less than half full', () => {
    const line = written('C4 D4 E4 F4 C4 D4 E4 F4 C4/1')
    expect(rowsOf(line, 8)).toEqual([
      { from: 0, to: 2, fills: true },
      { from: 2, to: 3, fills: false },
    ])
  })
})

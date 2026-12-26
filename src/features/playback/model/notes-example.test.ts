import { describe, expect, it } from 'vitest'
import { C_MAJOR } from '@/shared/lib/music'
import { writtenLine } from './example-sounds'
import { rowsOf } from './notes-example'

const line = (notes: string) =>
  writtenLine({ notes, bass: undefined, clef: 'treble', meter: '4/4', key: C_MAJOR })

describe('the rows of a written line', () => {
  it('gives a rest the room of a note', () => {
    const rests = line('r/4 C4 D4 E4 r/4 E4 F4 G4 r/4 G4 F4 E4 C4/2. r/4')
    expect(rowsOf(rests, 10)).toEqual([
      { from: 0, to: 2 },
      { from: 2, to: 4 },
    ])
  })

  it('counts no rest under a held note', () => {
    expect(rowsOf(line('C4/1 D4/1 E4/1 F4/1'), 4)).toEqual([{ from: 0, to: 4 }])
  })
})

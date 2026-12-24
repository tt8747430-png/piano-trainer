import { describe, expect, it } from 'vitest'
import type { PieceMusic } from '@/entities/piece'
import { barsDiffering } from './compare-versions'

const ORIGINAL: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C F G C'],
  staves: [{ notes: 'C5/4 | F4/4 | G4/4 | C5/4' }],
}

describe('Compare, as Sibelius’s', () => {
  it('names the bars where a version differs from its source', () => {
    const simpler = { ...ORIGINAL, staves: [{ notes: 'C5/4 | F4/4 | G4/2 G4/2 | C5/4' }] }
    expect(barsDiffering(ORIGINAL, simpler)).toEqual([2])
    const ended = { ...ORIGINAL, staves: [{ notes: 'C5/4 | F4/4 | G4/2 G4/2 | C5/2 E5/2' }] }
    expect(barsDiffering(ORIGINAL, ended)).toEqual([2, 3])
    expect(barsDiffering(ORIGINAL, { ...ORIGINAL })).toEqual([])
    expect(barsDiffering(undefined, simpler)).toBeUndefined()
  })
})

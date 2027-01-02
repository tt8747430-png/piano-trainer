import { describe, expect, it } from 'vitest'
import { addFlow, FIRST_FLOW, flowOf, focusFlow, type PieceMusic } from '@/entities/piece'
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
    expect(barsDiffering(ORIGINAL, simpler, FIRST_FLOW)).toEqual([2])
    const ended = { ...ORIGINAL, staves: [{ notes: 'C5/4 | F4/4 | G4/2 G4/2 | C5/2 E5/2' }] }
    expect(barsDiffering(ORIGINAL, ended, FIRST_FLOW)).toEqual([2, 3])
    expect(barsDiffering(ORIGINAL, { ...ORIGINAL }, FIRST_FLOW)).toEqual([])
    expect(barsDiffering(undefined, simpler, FIRST_FLOW)).toBeUndefined()
  })

  it('compares the movement in view, whichever was saved in front', () => {
    const second = addFlow(ORIGINAL)
    const two = focusFlow(second, FIRST_FLOW)
    const changed = focusFlow({ ...second, staves: [{ notes: 'C5/4' }] }, FIRST_FLOW)
    expect(barsDiffering(two, changed, FIRST_FLOW)).toEqual([])
    expect(barsDiffering(two, changed, flowOf(second).id)).toEqual([0])
    expect(barsDiffering(two, changed, FIRST_FLOW)).toEqual([])
  })

  it('says nothing of a movement the source does not have', () => {
    const two = addFlow(ORIGINAL)
    expect(barsDiffering(ORIGINAL, two, flowOf(two).id)).toBeUndefined()
  })
})

import { describe, expect, it } from 'vitest'
import {
  changesApplied,
  changesBetween,
  changesOf,
  checkedChanges,
  wholeChanges,
} from './music-changes'

const flow = (music: Record<string, unknown>, id = 'f1') => ({ id, music })

const ORIGINAL = {
  title: 'Morning',
  players: [{ id: 'v', kind: 'solo', instruments: [{ instrument: 'voice', staves: ['staff0'] }] }],
  flows: [
    flow({
      key: 'C',
      meter: '4/4',
      tempo: 80,
      pattern: 'r1',
      lines: ['{verse} C F', 'G C'],
      staves: [{ name: 'Voice', notes: 'C5/4 | F4/4 | G4/4 | C5/4' }],
      hands: { rh: 'E4/4 | A4/4 | B4/4 | E4/4', lh: 'C3/4 | F2/4 | G2/4 | C3/4' },
    }),
  ],
}

const SIMPLER = {
  ...ORIGINAL,
  flows: [
    flow({
      ...ORIGINAL.flows[0]?.music,
      staves: [{ name: 'Voice', notes: 'C5/4 | F4/4 | G4/2 G4/2 | C5/4' }],
      hands: { rh: 'E4/4 | A4/4 | B4/4 | E4/4' },
    }),
  ],
}

describe('a version kept as its changes over its source', () => {
  it('keeps only the bars that differ, and reads back to the same music', () => {
    const changes = changesBetween(ORIGINAL, SIMPLER)
    expect(changes).toEqual({
      flows: {
        f1: {
          staves: { at: { 0: { notes: { at: { 2: 'G4/2 G4/2' } } } } },
          hands: { cleared: ['lh'] },
        },
      },
    })
    expect(changesApplied(ORIGINAL, changes)).toEqual(SIMPLER)
  })

  it('shows a change to the original in every version that left that bar alone', () => {
    const changes = changesBetween(ORIGINAL, SIMPLER)
    const corrected = {
      ...ORIGINAL,
      flows: [
        flow({
          ...ORIGINAL.flows[0]?.music,
          staves: [{ name: 'Voice', notes: 'C5/4 | F4/4 | G4/4 | C5/2 E5/2' }],
        }),
      ],
    }
    const read = changesApplied(corrected, changes)
    expect(read.flows).toMatchObject([
      { music: { staves: [{ notes: 'C5/4 | F4/4 | G4/2 G4/2 | C5/2 E5/2' }] } },
    ])
  })

  it('carries song fields, removed fields, new staves and new movements', () => {
    const grown = {
      title: 'Morning',
      groups: [{ id: 'choir', players: ['v'] }],
      flows: [
        flow({
          ...ORIGINAL.flows[0]?.music,
          tempo: 60,
          staves: [
            { name: 'Voice', notes: 'C5/4 | F4/4 | G4/2 G4/2 | C5/4' },
            { clef: 'bass', notes: 'C3/4 | - | - | -' },
          ],
        }),
        {
          id: 'f2',
          title: 'Coda',
          music: { key: 'G', meter: '3/4', tempo: 60, pattern: 'r1', lines: ['{verse} G'] },
        },
      ],
    }
    const changes = checkedChanges(ORIGINAL, grown)
    expect(changes).toMatchObject({
      set: { groups: grown.groups },
      cleared: ['players'],
      movements: [{ id: 'f1' }, { id: 'f2', title: 'Coda' }],
    })
    expect(changesApplied(ORIGINAL, changes)).toEqual(grown)
  })

  it('keeps a whole copy as changes covering every bar, whatever the source', () => {
    const whole = wholeChanges(SIMPLER)
    expect(changesApplied({}, whole)).toEqual(SIMPLER)
    expect(changesApplied(ORIGINAL, whole)).toEqual(SIMPLER)
  })

  it('reads saved changes and refuses broken ones', () => {
    const changes = changesBetween(ORIGINAL, SIMPLER)
    expect(changesOf(JSON.parse(JSON.stringify(changes)))).toEqual(changes)
    expect(changesOf({ flows: { f1: { lines: { at: { one: 'C' } } } } })).toBeNull()
    expect(changesOf({ flows: { f1: { hands: { cleared: ['both'] } } } })).toBeNull()
    expect(changesOf({ movements: [{ title: 'No id' }] })).toBeNull()
    expect(changesOf('changes')).toBeNull()
  })
})

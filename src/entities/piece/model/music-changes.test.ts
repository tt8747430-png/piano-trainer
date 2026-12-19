import { describe, expect, it } from 'vitest'
import {
  barPrints,
  barsMoved,
  changesApplied,
  changesBetween,
  changesOf,
  changesRenumbered,
  checkedChanges,
  musicPrintsOf,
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
          staves: { at: { 0: { notes: { at: { 2: ' G4/2 G4/2 ' } } } } },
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

describe('renumbering a version when the original gains or loses bars', () => {
  it('follows each bar to where it moved', () => {
    const moved = barsMoved(['a', 'b', 'c', 'd'], ['a', 'x', 'b', 'c', 'd'])
    expect([0, 1, 2, 3].map(moved)).toEqual([0, 2, 3, 4])
    const cut = barsMoved(['a', 'b', 'c', 'd'], ['a', 'c', 'd'])
    expect([0, 1, 2, 3].map(cut)).toEqual([0, undefined, 1, 2])
    const replaced = barsMoved(['a', 'b', 'c'], ['a', 'x', 'c'])
    expect([0, 1, 2].map(replaced)).toEqual([0, 1, 2])
  })

  it('moves the version’s changed bars with the bars inserted before them', () => {
    const changes = changesBetween(ORIGINAL, SIMPLER)
    const inserted = {
      ...ORIGINAL,
      flows: [
        flow({
          ...ORIGINAL.flows[0]?.music,
          staves: [{ name: 'Voice', notes: 'r/4 | C5/4 | F4/4 | G4/4 | C5/4' }],
        }),
      ],
    }
    const renumbered = changesRenumbered(changes, barPrints(ORIGINAL), barPrints(inserted))
    expect(renumbered.flows?.f1?.staves?.at?.[0]?.notes?.at).toEqual({ 3: ' G4/2 G4/2 ' })
    expect(changesApplied(inserted, renumbered).flows).toMatchObject([
      { music: { staves: [{ notes: 'r/4 | C5/4 | F4/4 | G4/2 G4/2 | C5/4' }] } },
    ])
  })

  it('moves a changed staff with its staff when the original gains a staff above it', () => {
    const changes = changesBetween(ORIGINAL, SIMPLER)
    const withFlute = {
      ...ORIGINAL,
      flows: [
        flow({
          ...ORIGINAL.flows[0]?.music,
          staves: [
            { name: 'Flute', notes: 'E5/4 | E5/4 | E5/4 | E5/4' },
            { name: 'Voice', notes: 'C5/4 | F4/4 | G4/4 | C5/4' },
          ],
        }),
      ],
    }
    const renumbered = changesRenumbered(changes, barPrints(ORIGINAL), barPrints(withFlute))
    expect(Object.keys(renumbered.flows?.f1?.staves?.at ?? {})).toEqual(['1'])
    expect(changesApplied(withFlute, renumbered).flows).toMatchObject([
      { music: { staves: [{ name: 'Flute' }, { notes: expect.stringContaining('G4/2 G4/2') }] } },
    ])
  })

  it('moves a version’s slurs and hairpins with their bars, and drops one on a bar now gone', () => {
    const slur = { kind: 'slur', from: { bar: 3, beat: '0' }, to: { bar: 4, beat: '0' } }
    const hairpin = { kind: 'hairpin', from: { bar: 2, beat: '0' }, to: { bar: 2, beat: '2' } }
    const changes = {
      flows: {
        f1: {
          staves: { at: { 0: { set: { spans: [slur, hairpin] } } } },
          set: { handSpans: { rh: [slur] } },
        },
      },
    }
    const inserted = {
      ...ORIGINAL,
      flows: [
        flow({
          ...ORIGINAL.flows[0]?.music,
          staves: [{ name: 'Voice', notes: 'r/4 | C5/4 | F4/4 | G4/4 | C5/4' }],
          hands: { rh: 'r/4 | E4/4 | A4/4 | B4/4 | E4/4', lh: 'C3/4 | F2/4 | G2/4 | C3/4' },
        }),
      ],
    }
    const moved = changesRenumbered(changes, barPrints(ORIGINAL), barPrints(inserted)).flows?.f1
    const later = { kind: 'slur', from: { bar: 4, beat: '0' }, to: { bar: 5, beat: '0' } }
    expect(moved?.staves?.at?.[0]?.set?.spans).toEqual([
      later,
      { ...hairpin, from: { bar: 3, beat: '0' }, to: { bar: 3, beat: '2' } },
    ])
    expect(moved?.set?.handSpans).toEqual({ rh: [later] })
    const cut = {
      ...ORIGINAL,
      flows: [
        flow({
          ...ORIGINAL.flows[0]?.music,
          staves: [{ name: 'Voice', notes: 'C5/4 | F4/4 | C5/4' }],
        }),
      ],
    }
    const dropped = changesRenumbered(changes, barPrints(ORIGINAL), barPrints(cut)).flows?.f1
    expect(dropped?.staves?.at?.[0]?.set?.spans).toEqual([hairpin])
  })

  it('reads the music’s bars as short prints, one per bar of each text, and reads them back', () => {
    const prints = barPrints(ORIGINAL)
    expect(prints.f1?.staves[0]).toHaveLength(4)
    expect(prints.f1?.lines).toHaveLength(2)
    expect(prints.f1?.hands.rh).toHaveLength(4)
    expect(prints.f1?.staves[0]?.[0]).toMatch(/^[0-9a-z]{1,7}$/)
    expect(musicPrintsOf(JSON.parse(JSON.stringify(prints)))).toEqual(prints)
    expect(musicPrintsOf({ f1: { lines: ['ok'] } })).toBeNull()
    expect(musicPrintsOf({ f1: { ...prints.f1, lines: ['NOT A PRINT'] } })).toBeNull()
  })
})

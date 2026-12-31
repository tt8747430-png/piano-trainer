import { expect, it } from 'vitest'
import { basePrintsNamed } from './base-prints-step'

const prints = { 1: 'a1', 2: 'b2' }

it('carries the prints of the music each version is based on to their new name', () => {
  expect(
    basePrintsNamed({
      songVersions: {
        house: { list: [], next: 2, madeOn: { original: prints } },
        minuet: { list: [], next: 1 },
      },
      versions: { house: {} },
      versionsMadeOn: { house: prints },
      songs: [],
    }),
  ).toEqual({
    songVersions: {
      house: { list: [], next: 2, basePrints: { original: prints } },
      minuet: { list: [], next: 1 },
    },
    versions: { house: {} },
    versionBasePrints: { house: prints },
    songs: [],
  })
})

it('leaves a save it cannot read as it is', () => {
  expect(basePrintsNamed('broken')).toBe('broken')
})

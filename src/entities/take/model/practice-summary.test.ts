import { describe, expect, it } from 'vitest'
import { nextStep, weakAfter, weakZones } from './practice-summary'

describe('weakZones', () => {
  it.each([
    { what: 'a clean run has none', shares: [1, 1, 0.9], zones: [] },
    { what: 'one weak bar stands alone', shares: [1, 0.5, 1], zones: [{ first: 1, last: 1 }] },
    {
      what: 'weak bars side by side are one zone',
      shares: [0.5, 0.2, 1, 0.7],
      zones: [
        { first: 0, last: 1 },
        { first: 3, last: 3 },
      ],
    },
    {
      what: 'a bar with nothing to play ends a zone',
      shares: [0.5, null, 0.5],
      zones: [
        { first: 0, last: 0 },
        { first: 2, last: 2 },
      ],
    },
    { what: 'a bar at the limit is not weak', shares: [0.8], zones: [] },
  ])('$what', ({ shares, zones }) => {
    expect(weakZones(shares)).toEqual(zones)
  })
})

describe('nextStep', () => {
  it.each([
    { what: 'a weak bar between two good ones', bars: [1, 0.65, 1], loop: { first: 0, last: 1 } },
    { what: 'a weak last bar', bars: [1, 1, 0.65], loop: { first: 2, last: 2 } },
    { what: 'the weakest pair', bars: [1, 0.7, 1, 0.5, 0.5], loop: { first: 3, last: 4 } },
  ])('loops $what', ({ bars, loop }) => {
    expect(nextStep({ bars, speed: 1 })).toMatchObject({ kind: 'loop', bars: loop })
  })

  it('has nothing to add to a clean run at full tempo', () => {
    expect(nextStep({ bars: [1, 0.8, null, 1], speed: 1 })).toBeNull()
  })
})

describe('weakAfter', () => {
  const before = [
    { first: 0, last: 1 },
    { first: 5, last: 6 },
  ]
  it.each([
    { what: 'a whole run replaces the marks', played: null, found: [], after: [] },
    {
      what: 'a clean loop clears the bars it covered',
      played: { first: 0, last: 1 },
      found: [],
      after: [{ first: 5, last: 6 }],
    },
    {
      what: 'a loop keeps what is still weak in it',
      played: { first: 4, last: 7 },
      found: [{ first: 5, last: 5 }],
      after: [
        { first: 0, last: 1 },
        { first: 5, last: 5 },
      ],
    },
  ])('$what', ({ played, found, after }) => {
    expect(weakAfter(before, played, found)).toEqual(after)
  })
})

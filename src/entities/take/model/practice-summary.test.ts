import { describe, expect, it } from 'vitest'
import { weakAfter, weakZones } from './practice-summary'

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

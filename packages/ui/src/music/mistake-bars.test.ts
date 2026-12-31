import { describe, expect, it } from 'vitest'
import { mistakeBars, playedGroups, shownSteps } from './mistake-bars'

const played = Array.from({ length: 4 }, () => 'clean' as const)
const skipped = Array.from({ length: 4 }, () => 'unplayed' as const)

describe('the groups of bars a run shows', () => {
  it('leave out a group nothing was played in', () => {
    expect(playedGroups([...played, ...skipped], false)).toStrictEqual([
      { first: 0, steps: played },
    ])
  })

  it('keep a group that was played in part', () => {
    expect(playedGroups([...skipped, 'slip', 'unplayed'], false)).toStrictEqual([
      { first: 4, steps: ['slip', 'unplayed'] },
    ])
  })

  it('count the pickup into the first group', () => {
    expect(playedGroups([...played, ...played], true)).toStrictEqual([
      { first: 0, steps: [...played, 'clean'] },
      { first: 5, steps: played.slice(1) },
    ])
  })
})

it('tells a missed bar from one with wrong notes, and counts both as mistakes', () => {
  const steps = shownSteps(['clean', 'slip', 'slip', 'clean'], { missed: [2], unplayed: [3] })
  expect(steps).toEqual(['clean', 'slip', 'missed', 'unplayed'])
  expect(mistakeBars(steps)).toEqual({ first: 1, last: 2 })
})

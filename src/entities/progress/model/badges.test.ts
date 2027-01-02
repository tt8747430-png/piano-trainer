import { expect, it } from 'vitest'
import { badgesOf } from './badges'
import type { ProfileFigures } from './milestones'
import { noticesOf } from './notices'

const figures = (libraryBuilt: number): ProfileFigures => ({
  bestStreak: 0,
  songsLearned: 0,
  lessonsDone: 0,
  keysPractised: 0,
  daysPractised: 0,
  libraryBuilt,
  practiceSeconds: 0,
  recordings: 0,
  published: 0,
  midi: 0,
  bestAccuracy: 0,
})
const reached = { 'library:1': '2026-12-01', 'library:2': '2026-12-20' }
const library = (built: number, earned: Readonly<Record<string, string>>) =>
  badgesOf(figures(built), earned).find(({ id }) => id === 'library')

it('keeps a badge once earned, though the songs it counted are deleted', () => {
  expect(library(0, {})).toMatchObject({ earned: 0, tier: null })
  expect(library(0, reached)).toMatchObject({ earned: 2, tier: 'silver', have: 0 })
})

it('tells of a badge once, not again when deleted songs are made anew', () => {
  const at = '2027-01-02T10:00:00.000Z'
  const told = (earned: Readonly<Record<string, string>>) =>
    noticesOf(figures(0), figures(5), earned, at).map(({ ref }) => ref)
  expect(told({})).toEqual(['library:1', 'library:2'])
  expect(told(reached)).toEqual([])
})

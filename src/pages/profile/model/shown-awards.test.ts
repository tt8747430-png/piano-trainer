import { expect, it } from 'vitest'
import { badgesOf, MILESTONES } from '@/entities/progress'
import { shownAwards } from './shown-awards'

const NONE = {
  bestStreak: 0,
  songsLearned: 0,
  lessonsDone: 0,
  keysPractised: 0,
  daysPractised: 0,
  libraryBuilt: 0,
}

const named = (figures: typeof NONE, earned: Readonly<Record<string, string>>) =>
  shownAwards(
    badgesOf(figures, earned),
    MILESTONES.map(({ id }) => ({ id, day: earned[id] ?? null })),
    earned,
  ).map((award) => (award.kind === 'badge' ? award.badge.id : award.id))

it('shows the award earned last, then the ones nearest to being earned', () => {
  expect(
    named(
      { ...NONE, bestStreak: 2, lessonsDone: 1, daysPractised: 3 },
      { 'lessons:1': '2026-12-01', 'first-midi': '2026-12-20' },
    ),
  ).toEqual(['first-midi', 'streak', 'devotion'])
})

it('starts a new pianist with the first badges', () => {
  expect(named(NONE, {})).toEqual(['streak', 'repertoire', 'lessons'])
})

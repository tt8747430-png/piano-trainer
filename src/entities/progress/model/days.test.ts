import { expect, it } from 'vitest'
import { lastWeek, streakOf } from './days'

const FOUR = ['2026-12-27', '2026-12-28', '2026-12-29', '2026-12-30']

it.each([
  ['practised here today', FOUR, '2026-12-30', 4],
  ['flown west, where it is the day before again', FOUR, '2026-12-29', 4],
  [
    'flown west after a missed day, as it stood before the flight',
    ['2026-12-27', '2026-12-28', '2026-12-30'],
    '2026-12-29',
    1,
  ],
  ['a day from a wrong clock, far ahead', [...FOUR, '2031-01-01'], '2026-12-30', 4],
])('counts the streak: %s', (_, days, today, count) => {
  expect(streakOf(days, today).count).toBe(count)
})

it('ends the week at the day practised before flying west', () => {
  expect(lastWeek(FOUR, '2026-12-29').filter(({ practised }) => practised)).toHaveLength(4)
})

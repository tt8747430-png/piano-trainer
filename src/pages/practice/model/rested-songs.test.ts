import { expect, it } from 'vitest'
import { restedSongs } from './rested-songs'

const NOW = Date.parse('2027-01-31T12:00:00Z')
const daysAgo = (days: number) => ({ last: new Date(NOW - days * 86_400_000).toISOString() })

it('offers learned songs not played for two weeks, the one left last first', () => {
  const plays = { old: daysAgo(90), fresh: daysAgo(3), due: daysAgo(14), begun: daysAgo(40) }
  const learned = (id: string) => id !== 'begun'
  expect(restedSongs(['old', 'fresh', 'due', 'begun', 'unplayed'], plays, learned, NOW)).toEqual([
    { id: 'due', last: plays.due.last },
    { id: 'old', last: plays.old.last },
  ])
})

it('offers three at most', () => {
  const ids = ['a', 'b', 'c', 'd']
  const plays = Object.fromEntries(ids.map((id, i) => [id, daysAgo(20 + i)]))
  expect(restedSongs(ids, plays, () => true, NOW).map(({ id }) => id)).toEqual(['a', 'b', 'c'])
})

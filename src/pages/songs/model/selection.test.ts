import { expect, it } from 'vitest'
import { chosenAmong, toggledAll } from './selection'

it('keeps what was chosen before a search, in the order of the place', () => {
  const place = ['song:a', 'song:b', 'song:c'] as const
  expect(chosenAmong(place, new Set(['song:c', 'song:a', 'song:archived']))).toEqual([
    'song:a',
    'song:c',
  ])
})

it('chooses and lets go of all rows in sight, leaving the others chosen', () => {
  const found = ['song:b', 'song:c'] as const
  const all = toggledAll(found, new Set(['song:a', 'song:b']))
  expect([...all]).toEqual(['song:a', 'song:b', 'song:c'])
  expect([...toggledAll(found, all)]).toEqual(['song:a'])
})

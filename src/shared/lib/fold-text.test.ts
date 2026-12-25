import { expect, it } from 'vitest'
import { almostMatchesQuery, matchesQuery } from './fold-text'

it.each([
  ['amzing grace', true],
  ['amaizng', true],
  ['amazinng', true],
  ['amasing', true],
  ['amzng', false],
  ['grase', true],
  ['gras', false],
])('finds Amazing Grace by “%s”: %s', (query, found) => {
  expect(matchesQuery(['Amazing Grace'], query)).toBe(false)
  expect(almostMatchesQuery(['Amazing Grace'], query)).toBe(found)
})

import { expect, it } from 'vitest'
import { almostMatchesQuery, matchesQuery, queryMatcher } from './fold-text'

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

it('takes near matches only when nothing matches exactly', () => {
  const names = ['Amazing Grace', 'Grass']
  const found = (query: string) => names.filter(queryMatcher(names, (name) => [name], query))
  expect(found('grac')).toEqual(['Amazing Grace'])
  expect(found('grass')).toEqual(['Grass'])
  expect(found('amazinng grace')).toEqual(['Amazing Grace'])
  expect(found('')).toEqual(names)
  expect(found('waltz')).toEqual([])
})

it.each([
  ['минорный', 'Минорное трезвучие', true],
  ['минорная', 'Натуральный минор', true],
  ['уменьшенный', 'Уменьшённое трезвучие', true],
  ['гаммы', 'гамма', true],
  ['песни', 'Песня без слов', true],
  ['нота', 'Ноты', false],
  ['мажорная', 'Минорная гамма', false],
  ['chords', 'Minor chord', true],
  ['bass', 'Basic', false],
  ['cross', 'Crow', false],
])('finds by “%s”, whatever its ending, “%s”: %s', (query, name, found) => {
  expect(matchesQuery([name], query)).toBe(found)
})

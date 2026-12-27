import { expect, it } from 'vitest'
import type { IndexEntry } from './index-entries'
import { paletteGroups } from './palette-groups'

const term = (title: string): IndexEntry => ({
  id: title,
  kind: 'terms',
  title,
  words: [],
  target: { opens: 'term', term: title },
})
const found = [
  { kind: 'scales', entries: [{ ...term('The natural sign in scales'), kind: 'scales' }] },
  { kind: 'terms', entries: [term('Sign in')] },
] as const

it('puts the group that holds the very name typed first', () => {
  expect(paletteGroups(found, 'sign in').map(({ id }) => id)).toEqual(['glossary', 'practice'])
})

it('keeps the usual order when no name is typed in full', () => {
  expect(paletteGroups(found, 'sign').map(({ id }) => id)).toEqual(['practice', 'glossary'])
})

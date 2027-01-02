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

it('counts a song’s original name as its name', () => {
  const song = { ...term('Progress'), kind: 'songs', otherTitles: ['Progrès'] } as const
  const groups = paletteGroups([...found, { kind: 'songs', entries: [song] }], 'progrès')
  expect(groups[0]?.id).toBe('songs')
})

it('keeps the usual order when no name is typed in full', () => {
  expect(paletteGroups(found, 'sign').map(({ id }) => id)).toEqual(['practice', 'glossary'])
})

it('keeps the best of each kind when one kind alone would fill the group', () => {
  const scales = [1, 2, 3, 4, 5, 6, 7].map((n) => ({
    ...term(`Scale ${n}`),
    kind: 'scales' as const,
  }))
  const chords = ['Major triad', 'Major 6th'].map((title) => ({
    ...term(title),
    kind: 'chords' as const,
  }))
  const [practice] = paletteGroups(
    [
      { kind: 'scales', entries: scales },
      { kind: 'chords', entries: chords },
    ],
    'c major',
  )
  expect(practice?.entries.map(({ title }) => title)).toEqual([
    'Scale 1',
    'Scale 2',
    'Scale 3',
    'Scale 4',
    'Scale 5',
    'Major triad',
  ])
})

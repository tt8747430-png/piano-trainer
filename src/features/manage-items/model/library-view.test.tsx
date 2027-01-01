import { describe, expect, it } from 'vitest'
import {
  ALL,
  LIBRARY_FILTERS_OFF,
  libraryShown,
  placeChoices,
  type LibraryItem,
  type PracticeLibraryView,
} from './library-view'

const item = (id: string, facts: Pick<LibraryItem, 'texture' | 'feel'>): LibraryItem => ({
  id,
  name: id,
  detail: '',
  group: 'genres',
  picture: { kind: 'word', text: id, paint: 'sand' },
  link: <a href={`/${id}`}>{id}</a>,
  favourite: false,
  actions: [],
  ...facts,
})

const ITEMS = [
  item('block', { texture: 'block', feel: 'straight' }),
  item('funk', { texture: 'block', feel: 'syncopated' }),
  item('ballad', { texture: 'broken', feel: 'straight' }),
  item('blues', { texture: 'block', feel: 'swing' }),
]

const VIEW: PracticeLibraryView = { q: '', sort: 'name', place: ALL, ...LIBRARY_FILTERS_OFF }
const OPTIONS = {
  groups: [{ id: 'genres', name: 'Genres' }],
  personal: false,
  compare: (a: string, b: string) => a.localeCompare(b),
  names: { hidden: 'Hidden', favourites: 'Favourites', personal: 'Mine', recent: 'Recent' },
}

describe('the accompaniment library by texture and feel', () => {
  it('keeps the patterns of the chosen texture and feel, and counts each choice', () => {
    const shown = libraryShown(ITEMS, { ...VIEW, texture: 'block', feel: 'straight' }, OPTIONS)
    expect(shown.items.map((each) => each.id)).toEqual(['block'])
    expect(shown.filtering).toBe(true)
    const all = libraryShown(ITEMS, VIEW, OPTIONS)
    expect(all.textureCounts).toEqual({ block: 3, broken: 1, mixed: 0 })
    expect(all.feelCounts).toEqual({ straight: 2, swing: 1, syncopated: 1 })
  })
})

it('offers the hidden ones as a place while there are any, and while they are open', () => {
  const choices = (items: readonly LibraryItem[], place: string) =>
    placeChoices(libraryShown(items, { ...VIEW, place }, OPTIONS), false)
  const hidden = ITEMS.map((each, at) => (at === 0 ? { ...each, group: 'hidden' } : each))
  expect(choices(ITEMS, ALL)).toEqual(['all', 'favourites'])
  expect(choices(hidden, ALL)).toEqual(['all', 'favourites', 'hidden'])
  expect(choices(ITEMS, 'hidden')).toEqual(['all', 'favourites', 'hidden'])
})

it('keeps an empty folder of the learner’s own in its place, except in a narrowed list', () => {
  const groups = [
    { id: 'mine', name: 'Mine', keptEmpty: true },
    { id: 'genres', name: 'Genres' },
    { id: 'bare', name: 'Bare' },
  ]
  const sections = (view: Partial<PracticeLibraryView>) =>
    libraryShown(ITEMS, { ...VIEW, ...view }, { ...OPTIONS, groups }).sections.map(({ id }) => id)
  expect(sections({})).toEqual(['mine', 'genres'])
  expect(sections({ q: 'funk' })).toEqual(['genres'])
})

it('counts a choice among what the other filters keep', () => {
  const narrowed = libraryShown(ITEMS, { ...VIEW, texture: 'block' }, OPTIONS)
  expect(narrowed.feelCounts).toEqual({ straight: 1, swing: 1, syncopated: 1 })
  expect(narrowed.textureCounts).toEqual({ block: 3, broken: 1, mixed: 0 })
})

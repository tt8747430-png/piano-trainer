import { describe, expect, it } from 'vitest'
import { note, noteName } from '@piano/music'
import { searchIndex, type IndexEntry } from './index-entries'

const progression = (id: string, detail: string): IndexEntry => ({
  id,
  kind: 'progressions',
  title: id,
  detail,
  words: [],
  target: { opens: 'progression', id },
})

const ENTRIES = [
  progression('Clocks', 'I – v – v – ii'),
  progression('Turnaround', 'I – vi – ii – V – I'),
  progression('Jazz cadence', 'ii7 – V7 – Imaj7'),
  progression('Major cadence', 'ii – V – I'),
  progression('Minor cadence', 'ii° – V – i'),
]

const found = (query: string) =>
  searchIndex(ENTRIES, query).flatMap((group) => group.entries.map((entry) => entry.id))

describe('a progression looked for by its numerals', () => {
  it('comes in the order they are typed, the shortest first', () => {
    expect(found('ii V I')).toEqual(['Jazz cadence', 'Major cadence', 'Turnaround'])
    expect(found('ii-V-I')).toEqual(found('ii V I'))
  })

  it('is found however the numerals are cased', () => {
    expect(found('II V I')).toContain('Major cadence')
  })
})

describe('a chord looked for by its root and its name', () => {
  const minor: IndexEntry = {
    id: 'minor',
    kind: 'chords',
    title: 'Minor triad',
    detail: 'Cm',
    words: ['Cmin'],
    target: { opens: 'chord', root: note('C'), quality: 'min' },
    onRoot: (root) => ({
      title: 'Minor triad',
      detail: `${noteName(root)}m`,
      target: { opens: 'chord', root, quality: 'min' },
    }),
  }
  it.each([
    ['D minor', 'Dm', note('D')],
    ['ре minor', 'Dm', note('D')],
    ['F# minor', 'F#m', note('F', 1)],
    ['minor', 'Cm', note('C')],
    ['c sharp minor', 'C#m', note('C', 1)],
    ['E-flat minor', 'E♭m', note('E', -1)],
    ['аккорд ре minor', 'Dm', note('D')],
    ['a minor chord', 'Am', note('A')],
  ])('opens %s on its own root', (query, detail, root) => {
    expect(searchIndex([minor], query)[0]?.entries[0]).toMatchObject({ detail, target: { root } })
  })
})

describe('a name with a number in it', () => {
  const named = (title: string): IndexEntry => ({ ...progression(title, ''), title })
  const entries = [
    named('Dominant 7th'),
    named('Minor seventh'),
    named('Major 13th'),
    named('Perfect twelfth'),
  ]
  const titles = (query: string) =>
    searchIndex(entries, query).flatMap((group) => group.entries.map((entry) => entry.title))

  it.each([
    ['seventh', ['Minor seventh', 'Dominant 7th']],
    ['7th', ['Dominant 7th', 'Minor seventh']],
    ['dominant seventh', ['Dominant 7th']],
    ['minor 7th', ['Minor seventh']],
    ['thirteenth', ['Major 13th']],
    ['12th', ['Perfect twelfth']],
  ])('is found by %s, as a word or as a figure', (query, expected) => {
    expect(titles(query)).toEqual(expected)
  })
})

describe('a song looked for by the playlist it lies in', () => {
  const song = (title: string, within: readonly string[]): IndexEntry => ({
    ...progression(title, ''),
    title,
    within,
  })
  const entries = [
    song('Minuet in F', ['Bach notebook', 'Тетрадь Баха']),
    song('Minuet in A', []),
    song('March in D', ['Bach notebook', 'Тетрадь Баха']),
  ]
  const titles = (query: string) =>
    searchIndex(entries, query).flatMap((group) => group.entries.map((entry) => entry.title))

  it('is found by both names together', () => {
    expect(titles('Bach minuet')).toEqual(['Minuet in F'])
  })

  it('comes only when no name alone fits', () => {
    expect(titles('minuet')).toEqual(['Minuet in F', 'Minuet in A'])
    expect(searchIndex([...entries, song('Notebook', [])], 'notebook')[0]?.entries).toHaveLength(1)
  })
})

describe('chords found by a part of their names', () => {
  const chord = (title: string, detail: string): IndexEntry => ({
    id: title,
    kind: 'chords',
    title,
    detail,
    words: [],
    target: { opens: 'chord', root: note('C'), quality: 'maj' },
  })
  const chords = [
    chord('Доминантсептаккорд', 'C7'),
    chord('Dominant 7th', 'C7'),
    chord('7th flat 9', 'C7♭9'),
    chord('Септаккорд с пониженной ноной', 'C7♭9'),
  ]
  it.each([
    ['7th', ['Dominant 7th', '7th flat 9']],
    ['септаккорд', ['Доминантсептаккорд', 'Септаккорд с пониженной ноной']],
    ['7th flat 9', ['7th flat 9']],
  ])('come for “%s” in the chord table’s order, common chords first', (query, titles) => {
    expect(searchIndex(chords, query)[0]?.entries.map(({ title }) => title)).toEqual(titles)
  })
})

describe('a chord or a scale asked for with the word for its kind', () => {
  const entry = (kind: 'chords' | 'scales', title: string): IndexEntry => ({
    id: title,
    kind,
    title,
    words: [],
    target: { opens: 'scale', scale: 'natural' },
  })
  const both = [
    entry('chords', 'Minor triad'),
    entry('chords', 'Минорное трезвучие'),
    entry('scales', 'Natural minor'),
    entry('scales', 'Minor pentatonic'),
    entry('scales', 'Натуральный минор'),
  ]
  it.each([
    ['minor chord', ['Minor triad']],
    ['minor scale', ['Natural minor', 'Minor pentatonic']],
    ['минорный аккорд', ['Минорное трезвучие']],
    ['минорная гамма', ['Натуральный минор']],
  ])('is found by “%s”, the common ones first', (query, titles) => {
    const all = searchIndex(both, query).flatMap(({ entries }) => entries)
    expect(all.map(({ title }) => title)).toEqual(titles)
  })
})

describe('a note typed alone or beside other words', () => {
  const scale: IndexEntry = {
    id: 'scales:natural',
    kind: 'scales',
    title: 'C major',
    words: [],
    target: { opens: 'scale', scale: 'natural', root: note('C') },
    onRoot: (root) => ({
      title: `${noteName(root)} major`,
      target: { opens: 'scale', scale: 'natural', root },
    }),
  }
  const song = (title: string): IndexEntry => ({ ...progression(title, ''), title })
  const entries = [scale, song('Gets major applause'), song('Minuet in G major')]
  const titles = (query: string) =>
    searchIndex(entries, query).flatMap((group) => group.entries.map((entry) => entry.title))

  it.each([
    ['соль', 'G major'],
    ['ля бемоль', 'A♭ major'],
    ['f sharp', 'F# major'],
    ['g', 'G major'],
    ['гамма ре', 'D major'],
  ])('%s offers the scale on it', (query, title) => {
    expect(titles(query)).toContain(title)
  })

  it('stands as a word of its own when more is typed', () => {
    expect(titles('g major')).toEqual(['G major', 'Minuet in G major'])
    expect(
      searchIndex([...entries, { ...song('Funk'), detail: 'Short, sharp chords' }], 'f sharp')
        .flatMap((group) => group.entries)
        .map((entry) => entry.title),
    ).toEqual(['F# major'])
  })

  it.each([
    ['f sharp major', 'F♯ major'],
    ['e flat', 'Nocturne in E-flat major'],
    ['e♭ major', 'Nocturne in E-flat major'],
    ['b-flat', 'Minuet in B♭'],
  ])('%s finds a name that writes it the other way', (query, title) => {
    const names = ['F♯ major', 'Nocturne in E-flat major', 'Minuet in B♭'].map(song)
    const all = searchIndex(names, query).flatMap((group) => group.entries)
    expect(all.map((entry) => entry.title)).toEqual([title])
  })
})

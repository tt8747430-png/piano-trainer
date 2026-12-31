import { describe, expect, it } from 'vitest'
import { layoutFormatSchema, savedLayout } from './piece-layout'
import * as v from 'valibot'
import {
  layoutOf,
  layoutRefs,
  newCustomName,
  notationLayoutOf,
  savedSongLayouts,
  withCustomLayout,
  type LaidOut,
} from './song-layouts'

const choir: LaidOut = { staves: [{}, {}], leadSheet: true }

describe('custom layouts, as Dorico’s Add Custom Score Layout', () => {
  it('adds a layout with no players, named in turn', () => {
    const one = withCustomLayout(undefined, { kind: 'add', name: 'Custom score' })
    expect(one.custom).toEqual([{ id: 'c1', name: 'Custom score', players: [] }])
    expect(newCustomName(one, 'Custom score')).toBe('Custom score 2')
    const two = withCustomLayout(one, { kind: 'add', name: 'Custom score 2' })
    expect(two.custom?.map((each) => each.id)).toEqual(['c1', 'c2'])
  })

  it('renames, keeping the old name for an empty one', () => {
    const one = withCustomLayout(undefined, { kind: 'add', name: 'Custom score' })
    const named = withCustomLayout(one, { kind: 'rename', id: 'c1', name: '  Choir ' })
    expect(named.custom?.[0]?.name).toBe('Choir')
    expect(withCustomLayout(named, { kind: 'rename', id: 'c1', name: ' ' })).toBe(named)
  })

  it('chooses its players and deletes it', () => {
    const one = withCustomLayout(undefined, { kind: 'add', name: 'Choir' })
    const cast = withCustomLayout(one, { kind: 'players', id: 'c1', players: ['s', 'a', 's'] })
    expect(cast.custom?.[0]?.players).toEqual(['s', 'a'])
    expect(withCustomLayout(cast, { kind: 'remove', id: 'c1' })).toEqual({})
  })

  it('keeps an empty layout in a save, listed only where asked', () => {
    const one = withCustomLayout(undefined, { kind: 'add', name: 'Choir' })
    expect(savedSongLayouts(JSON.parse(JSON.stringify(one)))).toEqual(one)
    const music: LaidOut = { ...choir, layouts: one }
    expect(layoutRefs(music)).not.toContain('custom:c1')
    expect(layoutRefs(music, true)).toContain('custom:c1')
  })

  it('makes a student copy in one step: its players, the format, answers hidden', () => {
    const copy = withCustomLayout(undefined, {
      kind: 'add',
      name: 'Student copy',
      players: ['s', 'a', 's'],
      format: { pageSize: 'a5', answers: 'hidden' },
    })
    expect(copy.custom).toEqual([
      {
        id: 'c1',
        name: 'Student copy',
        players: ['s', 'a'],
        format: { pageSize: 'a5', answers: 'hidden' },
      },
    ])
  })
})

describe('answers shown or hidden by layout', () => {
  it('saves Hidden and leaves the standard Shown out', () => {
    expect(savedLayout({ answers: 'hidden' })).toEqual({ answers: 'hidden' })
    expect(savedLayout({ answers: 'shown' })).toBeUndefined()
    expect(savedLayout({ answers: 'blank' })).toBeUndefined()
    expect(v.is(layoutFormatSchema, { answers: 'hidden' })).toBe(true)
    expect(v.is(layoutFormatSchema, { answers: 'blank' })).toBe(false)
  })

  it('tells the notation which layouts leave answers blank', () => {
    const music: LaidOut = { ...choir, layouts: { score: { answers: 'hidden' } } }
    expect(notationLayoutOf(layoutOf(music)).answersHidden).toBe(true)
    expect(notationLayoutOf(layoutOf(choir)).answersHidden).toBeUndefined()
  })
})

it('saves the chord diagrams of a layout only when it prints them', () => {
  for (const chordDiagrams of ['above', 'list', 'both'] as const) {
    expect(savedLayout({ chordDiagrams })).toEqual({ chordDiagrams })
    expect(v.is(layoutFormatSchema, { chordDiagrams })).toBe(true)
  }
  expect(savedLayout({ chordDiagrams: 'none' })).toBeUndefined()
  expect(savedLayout({ chordDiagrams: 'guitar' })).toBeUndefined()
})

it('saves a capo of a layout only when there is one', () => {
  const capo = { capo: 3, capoPlace: 'only' } as const
  expect(savedLayout(capo)).toEqual(capo)
  expect(v.is(layoutFormatSchema, capo)).toBe(true)
  expect(savedLayout({ capo: 0, capoPlace: 'above' })).toBeUndefined()
})

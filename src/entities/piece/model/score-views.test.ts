import { describe, expect, it } from 'vitest'
import type { StaffName } from './types'
import { isLayoutRef, layoutOf, notationLayoutOf, stavesOutside, viewRefs } from './song-layouts'

const cast = (...names: string[]) => ({ staves: names.map((name) => ({ name })), leadSheet: true })
const closed = (...names: string[]) => layoutOf(cast(...names), 'closed').condensed
const piano = { staves: [], leadSheet: false }

describe('a closed score', () => {
  it('puts women over men on two staves', () => {
    expect(closed('Soprano', 'Alto', 'Tenor', 'Bass')).toEqual([
      ['staff0', 'staff1'],
      ['staff2', 'staff3'],
    ])
    expect(closed('Soprano 1', 'Soprano 2', 'Alto', 'Tenor', 'Bass')).toEqual([
      ['staff0', 'staff1', 'staff2'],
      ['staff3', 'staff4'],
    ])
    expect(closed('Soprano', 'Alto', 'Baritone')).toEqual([['staff0', 'staff1']])
  })

  it('halves a choir of men or of women', () => {
    expect(closed('Tenor 1', 'Tenor 2', 'Baritone', 'Bass')).toEqual([
      ['staff0', 'staff1'],
      ['staff2', 'staff3'],
    ])
    expect(closed('Soprano 1', 'Soprano 2', 'Alto')).toEqual([['staff0', 'staff1']])
    expect(closed('Soprano', 'Alto')).toEqual([['staff0', 'staff1']])
  })

  it('is offered for a choir, and the open score when the full score is condensed', () => {
    const choir = cast('Soprano', 'Alto')
    expect(viewRefs(choir)).toEqual(['score', 'closed', 'part:staff0', 'part:staff1'])
    const condensed = { ...choir, layouts: { score: { condense: true } } }
    expect(viewRefs(condensed)).toEqual(['score', 'open', 'part:staff0', 'part:staff1'])
    expect(layoutOf(condensed, 'open').condensed).toEqual([])
    expect(viewRefs(cast('Flute', 'Violin'))).not.toContain('closed')
  })
})

describe('one voice alone', () => {
  it('is offered for each hand and each voice written in it', () => {
    expect(viewRefs(piano)).toEqual(['score', 'staff:treble', 'staff:bass'])
    expect(viewRefs(piano, { treble: [1, 2] })).toEqual([
      'score',
      'staff:treble',
      'staff:treble:1',
      'staff:treble:2',
      'staff:bass',
    ])
  })

  it('is offered for two voices sharing a player’s staff, and not for a lone melody', () => {
    expect(viewRefs(cast('Women', 'Men'), { staff0: [1, 2] })).toEqual([
      'score',
      'part:staff0',
      'staff:staff0:1',
      'staff:staff0:2',
      'part:staff1',
    ])
    expect(viewRefs(cast('Melody'))).toEqual(['score'])
    const sung = { ...cast('Women', 'Men'), leadSheet: false }
    expect(viewRefs(sung, { treble: [1, 2] }).filter((ref) => ref.startsWith('staff:'))).toEqual([])
  })

  it('shows only that voice on its staff', () => {
    const shown = notationLayoutOf(layoutOf(piano, 'staff:treble:2'))
    expect(shown.staves).toEqual(['treble'])
    expect(shown.voices).toEqual({ treble: [2] })
    expect(notationLayoutOf(layoutOf(piano, 'staff:bass')).voices).toBeUndefined()
  })

  it('falls back to the full score when the staff is gone', () => {
    expect(layoutOf(piano, 'staff:staff3').ref).toBe('score')
  })
})

it.each([
  ['closed', true],
  ['open', true],
  ['staff:treble', true],
  ['staff:staff2:4', true],
  ['staff:staff2:5', false],
  ['staff:viola', false],
])('reads the address %s', (ref, valid) => {
  expect(isLayoutRef(ref)).toBe(valid)
})

it('leaves out the other staves while one part is edited, and edits no merged view', () => {
  const choir = cast('Soprano', 'Alto', 'Bass')
  expect(stavesOutside(choir, 'part:staff1')).toEqual(['staff0', 'staff2'])
  expect(stavesOutside(choir, 'score')).toEqual([])
  expect(stavesOutside(piano, 'staff:treble')).toEqual(['bass'])
  expect(stavesOutside(choir, 'closed')).toBeUndefined()
  expect(stavesOutside(piano, 'staff:treble:2')).toBeUndefined()
})

it('keeps cues in the part, and out of the full score', () => {
  const cues = [{ staff: 'staff1', from: 'staff0', first: 0, last: 1 }] as const
  const choir = {
    ...cast('Tenor 1', 'Tenor 2'),
    layouts: { score: { cues }, parts: { staff1: { cues } } },
  }
  expect(notationLayoutOf(layoutOf(choir, 'part:staff1')).cues).toEqual(cues)
  expect(notationLayoutOf(layoutOf(choir, 'score')).cues).toBeUndefined()
})

it('names a cue from a staff without a name of its own by the name the staff shows', () => {
  const cues = [{ staff: 'staff1', from: 'staff0', first: 0, last: 0 }] as const
  const song = {
    staves: [{}, { name: 'Flute' }],
    leadSheet: true,
    layouts: { parts: { staff1: { cues } } },
  }
  const words = {
    name: (name: StaffName) => (typeof name === 'string' ? name : name.en),
    kind: String,
    to: String,
    divisi: 'div.',
    unison: 'unis.',
  }
  expect(notationLayoutOf(layoutOf(song, 'part:staff1'), words).cues).toEqual([
    { ...cues[0], name: 'Melody' },
  ])
})

it('brackets a choir and joins the barlines of other groups', () => {
  const brackets = (music: Parameters<typeof layoutOf>[0]) =>
    notationLayoutOf(layoutOf(music)).brackets
  expect(brackets(cast('Soprano', 'Alto', 'Bass'))).toEqual([
    { staves: ['staff0', 'staff1', 'staff2'] },
  ])
  const strings = {
    ...cast('Violin', 'Cello'),
    groups: [{ id: 'g', players: ['staff0', 'staff1'] }],
  }
  expect(brackets(strings)).toEqual([{ staves: ['staff0', 'staff1'], barlinesJoined: true }])
  expect(brackets(cast('Flute', 'Violin'))).toBeUndefined()
})

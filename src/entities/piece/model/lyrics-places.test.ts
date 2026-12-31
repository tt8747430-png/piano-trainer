import { describe, expect, it } from 'vitest'
import * as v from 'valibot'
import type { LyricsPlaces } from '@piano/music/notation'
import { closedScore, openedScore } from './choir-staves'
import { readDraft, singingVoices, writeDraft, type Draft } from './draft'
import { layoutFormatSchema, notationStyleOf, savedLayout } from './piece-layout'
import { restaffed } from './restaff'

const PLACES: LyricsPlaces = { staff0: { 1: 'above', 2: 'below' }, staff1: { 1: 'above' } }

const choir = (lyricsPlaces: LyricsPlaces): Draft => ({
  ...readDraft({
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: ['{verse} C'],
    staves: [
      { name: 'Soprano', notes: 'E5/4' },
      { name: 'Alto', notes: 'C5/4' },
      { name: 'Tenor', clef: 'treble-8vb', notes: 'G4/4' },
      { name: 'Bass', clef: 'bass', notes: 'C3/4' },
    ],
    leadSheet: true,
  }),
  layouts: { score: { lyricsPlaces } },
})
const placesOf = (draft: Draft) => draft.layouts.score?.lyricsPlaces

describe('a place of its own for the lyrics of each voice', () => {
  it('is saved with the layout and read again', () => {
    const saved = JSON.parse(JSON.stringify(writeDraft(choir(PLACES))))
    expect(savedLayout(saved.layouts.score)).toEqual({ lyricsPlaces: PLACES })
    expect(v.is(layoutFormatSchema, saved.layouts.score)).toBe(true)
    expect(placesOf(readDraft(saved))).toEqual(PLACES)
    expect(notationStyleOf(undefined, { lyricsPlaces: PLACES }).lyricsPlaces).toEqual(PLACES)
  })

  it.each<[string, unknown, unknown]>([
    ['an unknown place', { staff0: { 1: 'left', 2: 'above' } }, { staff0: { 2: 'above' } }],
    ['an unknown staff or voice', { stave: { 1: 'above' }, staff0: { 7: 'above' } }, undefined],
    ['a staff with none', { staff0: {} }, undefined],
  ])('leaves out %s', (_what, lyricsPlaces, kept) => {
    expect(savedLayout({ lyricsPlaces })?.lyricsPlaces).toEqual(kept)
  })

  it('is absent from a song that has none, which reads as before', () => {
    expect(savedLayout({ lyricsPlace: 'above' })).toEqual({ lyricsPlace: 'above' })
    expect(notationStyleOf(undefined, { lyricsPlace: 'above' })).not.toHaveProperty('lyricsPlaces')
  })

  it('is offered for the voices that have lyrics', () => {
    const [first, ...others] = choir({}).staves
    const lyrics = [{ text: 'Glo', hyphen: true, held: 0 }]
    const lower = first?.notes.map((n) => ({ ...n, voice: 2 as const, lyrics })) ?? []
    const draft = { ...choir({}), staves: [{ clef: 'treble' as const, notes: lower }, ...others] }
    expect([singingVoices(draft, 'staff0'), singingVoices(draft, 'staff1')]).toEqual([[2], []])
  })

  it('goes with its staff', () => {
    const next = restaffed(choir(PLACES), (place) => (place === 0 ? null : place - 1))
    expect(placesOf(next)).toEqual({ staff0: { 1: 'above' } })
  })

  it('goes with its voice into a closed score and out again', () => {
    const open: LyricsPlaces = {
      staff0: { 1: 'above' },
      staff1: { 1: 'below' },
      staff3: { 1: 'above' },
    }
    const closed = closedScore(choir(open))
    expect(placesOf(closed)).toEqual({
      staff0: { 1: 'above', 2: 'below' },
      staff1: { 2: 'above' },
    })
    expect(placesOf(openedScore(closed))).toEqual(open)
  })
})

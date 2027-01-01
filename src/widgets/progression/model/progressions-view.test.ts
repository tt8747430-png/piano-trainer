import { expect, it } from 'vitest'
import {
  C_MAJOR,
  chordSymbol,
  keyFromParam,
  keyParam,
  numeralChord,
  parseNumerals,
} from '@piano/music'
import { chordPlayerSearch, type ProgressionsView } from './progressions-view'

it.each<[string, Omit<ProgressionsView, 'key'>, string]>([
  ['triads as they are', { p: 'ii-V-I', size: 'triads' }, 'Dm G C'],
  ['sevenths', { p: 'ii-V-I', size: 'sevenths' }, 'Dm7 G7 Cmaj7'],
  ['a chord borrowed from another key', { p: 'V/IV-IV', size: 'sevenths' }, 'C7 Fmaj7'],
  ['the chords of a mode', { p: 'i-iv', size: 'triads', mode: 'mixolydian' }, 'C F'],
  ['lead-in chords', { p: 'I-IV', size: 'triads', lead: 'v' }, 'G C F'],
])('hands the chord player %s', (_, view, chords) => {
  const { p, key } = chordPlayerSearch({ key: keyParam(C_MAJOR), ...view })
  const played = (parseNumerals(p) ?? []).map((numeral) =>
    chordSymbol(numeralChord(numeral, keyFromParam(key), 'triads')),
  )
  expect(played.join(' ')).toBe(chords)
})

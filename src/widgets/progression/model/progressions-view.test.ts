import { expect, it } from 'vitest'
import {
  C_MAJOR,
  chordSymbol,
  keyFromParam,
  keyParam,
  numeralChord,
  parseNumerals,
} from '@piano/music'
import { chordPlayerSearch, playerSearch, type ProgressionsView } from './progressions-view'

it.each<[string, Omit<ProgressionsView, 'key'>, string]>([
  ['triads as they are', { p: 'ii-V-I', size: 'triads' }, 'Dm G C'],
  ['sevenths', { p: 'ii-V-I', size: 'sevenths' }, 'Dm7 G7 Cmaj7'],
  ['a chord borrowed from another key', { p: 'V/IV-IV', size: 'sevenths' }, 'C7 Fmaj7'],
  ['the chords of a mode', { p: 'i-iv', size: 'triads', mode: 'mixolydian' }, 'C F'],
  ['the sevenths of a mode', { p: 'i-iv', size: 'sevenths', mode: 'mixolydian' }, 'C7 Fmaj7'],
  ['lead-in chords', { p: 'I-IV', size: 'triads', lead: 'v' }, 'G C F'],
])('hands the chord player and the Player %s', (_, given, chords) => {
  const view = { key: keyParam(C_MAJOR), ...given }
  const { p, key } = chordPlayerSearch(view)
  const played = (parseNumerals(p) ?? []).map((numeral) =>
    chordSymbol(numeralChord(numeral, keyFromParam(key), 'triads')),
  )
  expect(played.join(' ')).toBe(chords)
  const practised = playerSearch(view, { voicing: 'block', inversion: 0, names: 'chords' })
  const heard = (parseNumerals(practised.p) ?? []).map((numeral) =>
    chordSymbol(numeralChord(numeral, C_MAJOR, practised.chordSize ?? 'triads')),
  )
  expect(heard.join(' ')).toBe(chords)
})

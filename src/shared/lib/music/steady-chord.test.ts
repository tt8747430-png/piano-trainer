import { expect, it } from 'vitest'
import { midi, type Midi } from './pitch'
import { NO_CHORD_HEARD, steadyChord } from './steady-chord'

const said = (readings: readonly (readonly number[])[], levels: readonly number[] = []) => {
  let hearing = NO_CHORD_HEARD
  const chords: (readonly Midi[])[] = []
  for (const [at, reading] of readings.entries()) {
    const next = steadyChord(hearing, reading.map(midi), levels[at] ?? 0.1)
    hearing = next.hearing
    if (next.chord) chords.push(next.chord)
  }
  return chords
}
const C = [60, 64, 67]
const F = [60, 65, 69]

it('names a chord once it is heard the same three times, and only once', () => {
  expect(said([C, C])).toEqual([])
  expect(said([C, C, C, C, C])).toEqual([C])
})

it('passes over what is heard while the hands change chords', () => {
  expect(said([C, C, C, [60, 64, 65], [60, 65], F, F, F])).toEqual([C, F])
})

it('keeps the chord while its notes die away one by one', () => {
  const Am7 = [57, 60, 64, 67]
  expect(said([Am7, Am7, Am7, C, C, C, [60, 64], []])).toEqual([Am7])
})

it('names a chord inside the last one when it is struck anew', () => {
  const Am7 = [57, 60, 64, 67]
  expect(said([Am7, Am7, Am7, C, C, C], [0.2, 0.18, 0.1, 0.2, 0.2, 0.19])).toEqual([Am7, C])
})

it('names the same chord again when it is played after a silence', () => {
  expect(said([C, C, C, [], C, C, C])).toEqual([C, C])
})

it('waits for a chord: a note or two are not one', () => {
  expect(said([[60], [60], [60], [60, 64], [60, 64], [60, 64]])).toEqual([])
})

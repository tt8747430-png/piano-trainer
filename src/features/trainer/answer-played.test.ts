import { expect, it } from 'vitest'
import { midi, note, spellChord } from '@piano/music'
import { isWholeChord, playsAnswer } from './answer-played'
import type { Question } from './round-machine'

const keys = (...played: number[]) => played.map(midi)

const chord = (inversion: number | null): Question => ({
  mode: 'build-chord',
  root: note('C'),
  quality: 'maj',
  symbol: 'C',
  tones: spellChord(note('C'), 'maj'),
  inversion,
})
const interval: Question = {
  mode: 'build-interval',
  interval: 'P5',
  low: midi(60),
  high: midi(67),
  lowNote: note('C'),
  highNote: note('G'),
  way: 'up',
}
const read: Question = { mode: 'read-note', key: midi(65), spelled: note('F'), clef: 'treble' }

it.each([
  ['three different notes', keys(60, 63, 67), true],
  ['two notes', keys(60, 64), false],
  ['one note in three octaves', keys(48, 60, 72), false],
])('takes %s as a whole triad: %s', (_, played, whole) => {
  expect(isWholeChord(chord(null), played)).toBe(whole)
})

it.each([
  ['the chord in any octave', chord(null), keys(48, 52, 55), true],
  ['a wrong chord', chord(null), keys(60, 63, 67), false],
  ['the chord off its bass', chord(1), keys(60, 64, 67), false],
  ['the chord on its bass', chord(1), keys(64, 67, 72), true],
  ['the asked note of an interval', interval, keys(67), true],
  ['both notes of an interval', interval, keys(60, 67), true],
  ['an interval and a stray note', interval, keys(60, 62, 67), false],
  ['the note read', read, keys(65), true],
  ['the note read an octave off', read, keys(77), false],
])('%s', (_, question, played, right) => {
  expect(playsAnswer(question, played)).toBe(right)
})

import { expect, it } from 'vitest'
import { midi, note, spellChord, spellScale } from '@piano/music'
import { playsAnswer, wholeAnswer } from './answer-played'
import { drawRound } from './draw'
import type { Cadence } from './ladders/cadences'
import { roundReducer, startRound, type Question } from './round-machine'

const keys = (...played: number[]) => played.map(midi)
const together = (...played: number[]) => ({ together: keys(...played), line: keys(...played) })
const line = (...played: number[]) => ({
  together: keys(...played.slice(-1)),
  line: keys(...played),
})

const chord = (inversion: number | null): Question => ({
  mode: 'build-chord',
  root: note('C'),
  quality: 'maj',
  symbol: 'C',
  tones: spellChord(note('C'), 'maj'),
  inversion,
})
const scale: Question = {
  mode: 'build-scale',
  root: note('C'),
  kind: 'major',
  notes: spellScale(note('C'), 'major'),
}
const interval: Question = {
  mode: 'build-interval',
  interval: 'P5',
  low: midi(60),
  high: midi(67),
  lowNote: note('C'),
  highNote: note('G'),
  way: 'up',
}
const before = (cadence: Cadence): Question =>
  drawRound(
    {
      kind: 'cadences',
      drill: 'entry',
      cadences: [cadence],
      keys: [{ tonic: note('C'), minor: false }],
    },
    { index: 0, random: () => 0 },
  )
const read: Question = { mode: 'read-note', key: midi(65), spelled: note('F'), clef: 'treble' }

it.each([
  ['three different notes', chord(null), together(60, 63, 67), 3],
  ['two notes', chord(null), together(60, 64), undefined],
  ['one note in three octaves', chord(null), together(48, 60, 72), undefined],
  ['a triad one note at a time', chord(null), line(60, 64, 67), undefined],
  ['a scale up to its octave', scale, line(60, 62, 64, 65, 67, 69, 71, 72), 8],
  ['a scale down to its octave', scale, line(72, 71, 69, 67, 65, 64, 62, 60), 8],
  ['a scale that stops before its octave', scale, line(60, 62, 64, 65, 67, 69, 71), undefined],
])('takes %s as %s', (_, question, played, count) => {
  expect(wholeAnswer(question, played)?.length).toBe(count)
})

it.each([
  ['the chord in any octave', chord(null), together(48, 52, 55), true],
  ['a wrong chord', chord(null), together(60, 63, 67), false],
  ['the chord off its bass', chord(1), together(60, 64, 67), false],
  ['the chord on its bass', chord(1), together(64, 67, 72), true],
  ['the scale', scale, line(60, 62, 64, 65, 67, 69, 71, 72), true],
  ['the scale with a wrong note', scale, line(60, 62, 63, 65, 67, 69, 71, 72), false],
  ['the asked note of an interval', interval, together(67), true],
  ['both notes of an interval', interval, together(60, 67), true],
  ['an interval and a stray note', interval, together(60, 62, 67), false],
  ['the dominant before a tonic', before('authentic'), together(55, 59, 62), true],
  ['its seventh chord', before('authentic'), together(55, 59, 62, 65), true],
  ['its seventh chord off the bass asked', before('perfect'), together(59, 62, 65, 67), false],
  ['a seventh chord before a tonic', before('plagal'), together(53, 57, 60, 63), false],
  ['a seventh where a chord alone is asked', chord(null), together(60, 64, 67, 70), false],
  ['the note read', read, together(65), true],
  ['the note read an octave off', read, together(77), false],
])('%s', (_, question, played, right) => {
  expect(playsAnswer(question, played)).toBe(right)
})

it('waits for the asked note of an interval when its given note is pressed', () => {
  const round = startRound(interval)
  const given = roundReducer(round, { type: 'pressKey', midi: midi(60) })
  expect(given).toBe(round)
  expect(roundReducer(given, { type: 'pressKey', midi: midi(67) }).result?.correct).toBe(true)
})

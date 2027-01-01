import { describe, expect, it } from 'vitest'
import { midi, note, spellChord } from '@piano/music'
import { voiceCadence } from './ladders/cadences'
import { roundReducer, startRound, type Question } from './round-machine'

const TRIAD: Question = {
  mode: 'chord-card',
  show: 'name',
  root: note('C'),
  quality: 'maj',
  symbol: 'C',
  tones: spellChord(note('C'), 'maj'),
  inversion: null,
}
const FIRST_INVERSION: Question = { ...TRIAD, inversion: 1 }
const key = { tonic: note('C'), minor: false }
const AUTHENTIC: Question = {
  mode: 'cadence-card',
  show: 'name',
  cadence: 'authentic',
  key,
  voicing: voiceCadence('authentic', key),
}

const played = (question: Question, keys: readonly number[]) =>
  keys.reduce(
    (state, each) => roundReducer(state, { type: 'pressKey', midi: midi(each) }),
    startRound(question),
  ).result

const TURNED = { kind: 'revealed', correct: true, played: true }

describe('a card answered on the keys', () => {
  it.each([
    ['a chord in any octave', TRIAD, [48, 52, 55], TURNED],
    ['a chord found after other keys', TRIAD, [61, 60, 64, 67], TURNED],
    ['part of a chord', TRIAD, [60, 64], null],
    ['an inversion from its bass', FIRST_INVERSION, [64, 67, 72], TURNED],
    ['an inversion from another bass', FIRST_INVERSION, [60, 64, 67], null],
    ['both chords of a cadence', AUTHENTIC, [55, 59, 62, 60, 64, 67], TURNED],
    ['a cadence backwards', AUTHENTIC, [60, 64, 67, 55, 59, 62], null],
    ['the last chord alone', AUTHENTIC, [60, 64, 67], null],
  ])('%s', (_, question, keys, result) => {
    expect(played(question, keys)).toEqual(result)
  })

  it('leaves a card that shows its keys for Reveal', () => {
    expect(played({ ...TRIAD, show: 'keys' }, [60, 64, 67])).toBeNull()
  })
})

it('counts a card as missed when its time runs out', () => {
  const ended = roundReducer(startRound(TRIAD), { type: 'timeUp' })
  expect(ended.result).toEqual({ kind: 'revealed', correct: false })
})

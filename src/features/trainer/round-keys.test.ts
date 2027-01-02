import type { KeyMark } from '@piano/ui/music'
import { expect, it } from 'vitest'
import { midi, note, pitchClassOf, type Midi } from '@piano/music'
import { buildScale, chordRole, drawRound, keyDegrees, nameProgression, nameScale } from './draw'
import { answerKeys, answerMarks, targetKeys } from './round-keys'
import type { Question } from './round-machine'

const inEnglish = (degree: string) => degree

const G_MAJOR: Question = {
  mode: 'build-chord',
  root: note('G'),
  quality: 'major',
  symbol: 'G',
  inversion: null,
  tones: [
    {
      role: 'root',
      degree: '1',
      note: note('G'),
      pitchClass: pitchClassOf(note('G')),
      semitones: 0,
    },
    {
      role: '3rd',
      degree: '3',
      note: note('B'),
      pitchClass: pitchClassOf(note('B')),
      semitones: 4,
    },
    {
      role: '5th',
      degree: '5',
      note: note('D'),
      pitchClass: pitchClassOf(note('D')),
      semitones: 7,
    },
  ],
}

it('names the notes a chord still lacked, apart from the ones that were played', () => {
  const { marks, wrong } = answerKeys(G_MAJOR, [midi(67), midi(72)], inEnglish)
  expect(marks.get(midi(67))).toEqual({ tone: 'root', text: '1', note: note('G') })
  expect(
    [...marks.values()].filter((mark) => mark.state === 'missing').map((mark) => mark.note),
  ).toEqual([note('B'), note('D')])
  expect([...wrong]).toEqual([midi(72)])
})

it('keeps the starting note of an interval and names the note above it that was missed', () => {
  const { marks, wrong } = answerKeys(
    {
      mode: 'build-interval',
      interval: 'M3',
      low: midi(68),
      high: midi(72),
      lowNote: note('A', -1),
      highNote: note('C'),
      way: 'up',
    },
    [midi(61)],
    inEnglish,
  )
  expect(marks.get(midi(68))).toEqual({ tone: 'lower', note: note('A', -1) })
  expect(marks.get(midi(72))).toEqual({ tone: 'scale', note: note('C'), state: 'missing' })
  expect([...wrong]).toEqual([midi(61)])
})

it('paints a scale as tonic and scale notes, never as the tones of a chord', () => {
  const scale = buildScale(note('D'), 'locrian', undefined)
  const degrees = keyDegrees({ tonic: note('G'), minor: false })
  const tones = (marks: ReadonlyMap<Midi, KeyMark>) =>
    new Set([...marks.values()].map((mark) => mark.tone))
  const both = new Set(['tonic', 'scale'])
  expect(tones(answerMarks(scale))).toEqual(both)
  expect(tones(answerMarks(nameScale(note('G'), 'major', true, ['major'])))).toEqual(both)
  expect(tones(answerKeys(scale, [midi(62), midi(63)], inEnglish).marks)).toEqual(both)
  expect(tones(answerMarks(degrees))).toEqual(both)
  expect(tones(answerKeys(degrees, [midi(67), midi(69)], inEnglish).marks)).toEqual(both)
})

it('names the tones of the chord that was heard, and lights no chord of a progression at rest', () => {
  const key = { tonic: note('F'), minor: false }
  const role = chordRole(key, 'IV', ['I', 'IV', 'V'])
  expect([...answerMarks(role).values()].map((mark) => [mark.tone, mark.note])).toEqual([
    ['root', note('B', -1)],
    ['3rd', note('D')],
    ['5th', note('F')],
  ])
  expect([...answerMarks(role).keys()]).toEqual(targetKeys(role))
  expect(answerMarks(nameProgression(key, 'I IV V I', ['I IV V I'])).size).toBe(0)
})

it('names the degrees of a scale on its keys as the language writes them', () => {
  const inRussian = (degree: string) => ({ '1': 'I', '2': 'II' })[degree] ?? degree
  const texts = (question: Question) =>
    [...answerKeys(question, [midi(67), midi(69)], inRussian).marks.values()].map(
      (mark) => mark.text,
    )
  const major = { tonic: note('G'), minor: false }
  expect(texts(keyDegrees(major))).toEqual(['I', 'II'])
  expect(texts(buildScale(note('G'), 'major', undefined)).slice(0, 2)).toEqual(['I', 'II'])
})

it.each([
  ['an octave higher', [72, 74, 76, 79, 81, 83, 84], 77],
  ['two octaves lower', [36, 38, 40, 43, 45, 47, 48], 41],
  ['where the answer stands', [60, 62, 64, 67, 69, 71, 72], 65],
  ['in two octaves at once', [67, 69, 71, 72, 62, 64], 65],
])('names a missed note of a scale in the octave it was played in: %s', (_, played, missed) => {
  const { marks } = answerKeys(
    buildScale(note('C'), 'major', undefined),
    played.map(midi),
    inEnglish,
  )
  const missing = [...marks].filter(([, mark]) => mark.state === 'missing').map(([key]) => key)
  expect(missing).toEqual([midi(missed)])
})

it('names a missed note on a key that is shown', () => {
  const { marks } = answerKeys(
    buildScale(note('C'), 'major', undefined),
    [72, 74, 76, 79, 81, 83, 84].map(midi),
    inEnglish,
    { from: midi(48), to: midi(76) },
  )
  expect(marks.get(midi(65))?.state).toBe('missing')
  expect(marks.has(midi(77))).toBe(false)
})

it('marks the seventh of a dominant played before the tonic as right', () => {
  const question = drawRound(
    {
      kind: 'cadences',
      drill: 'entry',
      cadences: ['perfect'],
      keys: [{ tonic: note('C'), minor: false }],
    },
    { index: 0, random: () => 0 },
  )
  const dominant = [55, 59, 62].map(midi)
  const seventh = answerKeys(question, [...dominant, midi(65)], inEnglish)
  expect([...seventh.wrong]).toEqual([])
  expect(seventh.marks.get(midi(65))?.note).toEqual(note('F'))
  expect(answerKeys(question, dominant, inEnglish).marks.size).toBe(3)
})

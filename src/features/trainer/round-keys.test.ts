import { expect, it } from 'vitest'
import { midi, note, pitchClassOf } from '@/shared/lib/music'
import { answerKeys } from './round-keys'
import type { Question } from './round-machine'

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
  const { marks, wrong } = answerKeys(G_MAJOR, [midi(67), midi(72)])
  expect(marks.get(midi(67))).toEqual({ tone: 'root', label: '1', note: note('G') })
  expect([...marks.values()].filter((mark) => mark.missing).map((mark) => mark.note)).toEqual([
    note('B'),
    note('D'),
  ])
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
  )
  expect(marks.get(midi(68))).toEqual({ tone: 'tonic', label: note('A', -1) })
  expect(marks.get(midi(72))).toEqual({ tone: 'scale', label: note('C'), missing: true })
  expect([...wrong]).toEqual([midi(61)])
})

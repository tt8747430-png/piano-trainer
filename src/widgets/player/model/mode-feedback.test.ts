import { describe, expect, it } from 'vitest'
import { initialPractice, practiceReducer } from '@/features/playback'
import { tappedLine } from '@/shared/lib/exercise/testing'
import { midi, parseNoteName } from '@piano/music'
import { modeFeedback, passReport } from './mode-feedback'

const SONG = tappedLine('C4@0 D4@1')

describe('what Wait says after a wrong key', () => {
  it('names the wrong note and still says what to play', () => {
    const playing = practiceReducer(initialPractice(SONG, 'wait', 'both'), { type: 'play' })
    const wrong = practiceReducer(playing, { type: 'noteOn', midi: midi(65) })
    expect(modeFeedback(SONG, wrong)).toEqual({
      kind: 'not',
      note: parseNoteName('F'),
      notes: [{ hand: 'rh', notes: [parseNoteName('C')], got: [] }],
    })
  })
  it.each([
    [72, 'lower'],
    [48, 'higher'],
  ])('says which way the octave lies and still what to play (key %i)', (key, way) => {
    const playing = practiceReducer(initialPractice(SONG, 'wait', 'both'), { type: 'play' })
    const wrong = practiceReducer(playing, { type: 'noteOn', midi: midi(key) })
    expect(modeFeedback(SONG, wrong)).toEqual({
      kind: 'octave',
      way,
      notes: [{ hand: 'rh', notes: [parseNoteName('C')], got: [] }],
    })
  })
})

it('says that the music follows the player, before Play and after it', () => {
  const ready = initialPractice(SONG, 'follow', 'both')
  const begun = practiceReducer(ready, { type: 'noteOn', midi: midi(60) })
  expect([ready, begun].map((state) => modeFeedback(SONG, state))).toEqual([
    { kind: 'follow' },
    { kind: 'follow' },
  ])
})

it('names the awaited notes before Play and while stopped, without the last key played', () => {
  const ready = initialPractice(SONG, 'wait', 'both')
  const begun = practiceReducer(ready, { type: 'play' })
  const wrong = practiceReducer(begun, { type: 'noteOn', midi: midi(65) })
  const stopped = practiceReducer(wrong, { type: 'stop' })
  const asksC = {
    kind: 'play',
    notes: [{ hand: 'rh', notes: [parseNoteName('C')], got: [] }],
  }
  expect([ready, stopped].map((state) => modeFeedback(SONG, state))).toEqual([asksC, asksC])
})

it('says nothing while stopped on a chord already played', () => {
  const right = practiceReducer(initialPractice(SONG, 'wait', 'both'), {
    type: 'noteOn',
    midi: midi(60),
  })
  expect(modeFeedback(SONG, right)).toEqual({ kind: 'right' })
  expect(modeFeedback(SONG, practiceReducer(right, { type: 'stop' }))).toBeNull()
})

it('names a note both hands play once', () => {
  const both = tappedLine('C4@0 C3@0/lh D4@1')
  const playing = practiceReducer(initialPractice(both, 'wait', 'both'), { type: 'play' })
  expect(playing.expected).toHaveLength(2)
  expect(modeFeedback(both, playing)).toEqual({
    kind: 'play',
    notes: [{ hand: 'both', notes: [parseNoteName('C')], got: [] }],
  })
})

it('names each hand apart when they play different notes', () => {
  const both = tappedLine('G4@0 B4@0 G2@0/lh D4@1')
  const playing = practiceReducer(initialPractice(both, 'wait', 'both'), { type: 'play' })
  expect(playing.expected).toHaveLength(3)
  expect(modeFeedback(both, playing)).toEqual({
    kind: 'play',
    notes: [
      { hand: 'lh', notes: [parseNoteName('G')], got: [] },
      { hand: 'rh', notes: [parseNoteName('G'), parseNoteName('B')], got: [] },
    ],
  })
})

it('tells the notes already played from those still to come', () => {
  const both = tappedLine('G4@0 B4@0 G2@0/lh D4@1')
  const playing = practiceReducer(initialPractice(both, 'wait', 'both'), { type: 'play' })
  const begun = practiceReducer(playing, { type: 'noteOn', midi: midi(71) })
  expect(modeFeedback(both, begun)).toEqual({
    kind: 'play',
    notes: [
      { hand: 'lh', notes: [parseNoteName('G')], got: [] },
      { hand: 'rh', notes: [parseNoteName('G'), parseNoteName('B')], got: [parseNoteName('B')] },
    ],
  })
})

it('counts a note both hands play as played once both have it', () => {
  const both = tappedLine('C4@0 C3@0/lh D4@1')
  const playing = practiceReducer(initialPractice(both, 'wait', 'both'), { type: 'play' })
  const begun = practiceReducer(playing, { type: 'noteOn', midi: midi(60) })
  expect(modeFeedback(both, begun)).toEqual({
    kind: 'play',
    notes: [{ hand: 'both', notes: [parseNoteName('C')], got: [] }],
  })
})

it('scores a pass by the bars that were played, not the ones before its start', () => {
  const song = tappedLine('C4@0 D4@4 E4@8 F4@9')
  let state = practiceReducer(initialPractice(song, 'wait', 'both'), {
    type: 'jumpToBeatGroup',
    beatGroup: 2,
  })
  state = practiceReducer(state, { type: 'play' })
  for (const key of [61, 64]) state = practiceReducer(state, { type: 'noteOn', midi: midi(key) })
  state = practiceReducer(state, { type: 'advance', arrival: state.arrival })
  state = practiceReducer(state, { type: 'noteOn', midi: midi(65) })
  state = practiceReducer(state, { type: 'advance', arrival: state.arrival })
  expect(modeFeedback(song, state)).toMatchObject({
    kind: 'finished',
    score: 50,
    played: { 2: 2 },
  })
})

it('says to press Play when the practised hand comes in later, and leaves the line empty while it plays', () => {
  const later = tappedLine('C3@0/lh G4@2')
  const ready = initialPractice(later, 'wait', 'rh')
  const playing = practiceReducer(ready, { type: 'play' })
  expect([ready, playing].map((state) => modeFeedback(later, state))).toEqual([
    { kind: 'comesIn' },
    null,
  ])
})

it('scores only the part taken, whichever hand is written for it', () => {
  const song = tappedLine('C4@0 C3@1/lh D4@2 E4@3')
  const part = { hands: 'both', mine: ['bass'] } as const
  expect(passReport(song, part, { 0: 1 }).score).toBe(0)
})

import { describe, expect, it } from 'vitest'
import { tappedLine } from '@/shared/lib/exercise/testing'
import { midi, type Hands } from '@piano/music'
import { initialPractice, practiceReducer, tappedBy, type PracticeState } from './practice-machine'
import {
  followsClock,
  followsPlayer,
  PRACTICE_MODES,
  tapsRhythm,
  waitsForNotes,
} from './practice-mode'

const SONG = tappedLine('C4@0 D4@1 E4@2')

describe('practice modes', () => {
  it('has one that waits for each note, one that follows the player and one that hears taps', () => {
    expect(PRACTICE_MODES).toEqual(['listen', 'wait', 'follow', 'rhythm'])
    expect(PRACTICE_MODES.map(waitsForNotes)).toEqual([false, true, false, false])
    expect(PRACTICE_MODES.map(followsClock)).toEqual([true, false, true, true])
    expect(PRACTICE_MODES.map(followsPlayer)).toEqual([false, false, true, false])
    expect(PRACTICE_MODES.map(tapsRhythm)).toEqual([false, false, false, true])
  })
})

describe('going back', () => {
  const at = (beatGroup: number) =>
    practiceReducer(initialPractice(SONG, 'listen', 'both'), { type: 'jumpToBeatGroup', beatGroup })
  const back = (state: PracticeState) => practiceReducer(state, { type: 'back' }).beatGroup

  it('goes to where playing last began, then to the beginning', () => {
    const played = practiceReducer(
      practiceReducer(practiceReducer(at(1), { type: 'play' }), { type: 'reach', beatGroup: 2 }),
      { type: 'stop' },
    )
    const began = practiceReducer(played, { type: 'back' })
    expect(began.beatGroup).toBe(1)
    expect(back(began)).toBe(0)
  })

  it('goes straight to the beginning while the bar it began in still sounds', () => {
    expect(back(practiceReducer(at(1), { type: 'play' }))).toBe(0)
  })
})

describe('the practice machine in Wait mode', () => {
  const play = (line: string, keys: readonly number[], hands: Hands = 'both') =>
    keys.reduce(
      (state, key) => practiceReducer(state, { type: 'noteOn', midi: midi(key) }),
      practiceReducer(initialPractice(tappedLine(line), 'wait', hands), { type: 'play' }),
    )

  it.each([
    ['a line', 'C4@0 D4@1 E4@2 F4@3', [60, 62, 64], 2],
    ['one key again and again', 'C4@0 C4@1 C4@2 D4@3', [60, 60, 60], 2],
    ['chords', 'C4@0 E4@0 D4@1 F4@1 E4@2', [60, 64, 62, 65], 1],
  ])('keeps up with fast playing: %s', (_, line, keys, beatGroup) => {
    expect(play(line, keys)).toMatchObject({ beatGroup, outcome: 'correct', slips: {} })
  })

  it('counts a pause on the way, never the time taken to find the first note', () => {
    const pausedAfter = (keys: readonly number[]) =>
      practiceReducer(play('C4@0 D4@1', keys), { type: 'pause' }).pauses
    expect(pausedAfter([60])).toEqual({})
    expect(pausedAfter([60, 62])).toEqual({ 0: 1 })
  })

  it('keeps every note played early while the other hand has its own', () => {
    let state = play('C5@0 C3@1/lh D5@2 E5@3 F5@4', [72, 74, 76], 'rh')
    for (const _ of [1, 2, 3])
      state = practiceReducer(state, { type: 'advance', arrival: state.arrival })
    expect(state).toMatchObject({ beatGroup: 3, outcome: 'correct', slips: {} })
  })

  it('does not step over a note when the pause after the last one ends late', () => {
    const first = play('C4@0 D4@1 E4@2', [60])
    const second = practiceReducer(first, { type: 'noteOn', midi: midi(62) })
    expect(practiceReducer(second, { type: 'advance', arrival: first.arrival })).toBe(second)
  })

  it('counts no pass of a loop in which the practised hand only rests', () => {
    const resting = practiceReducer(
      initialPractice(tappedLine('C5@0 C3@1/lh C3@2/lh'), 'wait', 'rh', { first: 1, last: 2 }),
      { type: 'play' },
    )
    const round = [1, 2].reduce(
      (state) => practiceReducer(state, { type: 'advance', arrival: state.arrival }),
      resting,
    )
    expect(round).toMatchObject({ beatGroup: 1, passes: 0, lastPassSlips: null })
  })

  it('lets go of a wrong key when the run is stopped', () => {
    const wrong = play('C4@0 D4@1', [61])
    expect(wrong.wrong).toBe(61)
    expect(practiceReducer(wrong, { type: 'stop' })).toMatchObject({
      wrong: null,
      outcome: 'waiting',
      slips: wrong.slips,
    })
  })
})

describe('the practice machine in Follow me', () => {
  const ready = initialPractice(SONG, 'follow', 'both')

  it('begins with the first note played, and with no other', () => {
    expect(practiceReducer(ready, { type: 'noteOn', midi: midi(60) })).toMatchObject({
      playing: true,
      beatGroup: 0,
    })
    expect(practiceReducer(ready, { type: 'noteOn', midi: midi(62) })).toBe(ready)
  })
})

describe('the practice machine in rhythm mode', () => {
  const playing = practiceReducer(initialPractice(SONG, 'rhythm', 'both'), { type: 'play' })

  it('expects no keys and follows the transport', () => {
    expect(playing.expected).toEqual([])
    expect(practiceReducer(playing, { type: 'reach', beatGroup: 2 }).beatGroup).toBe(2)
    expect(practiceReducer(playing, { type: 'noteOn', midi: midi(60) })).toBe(playing)
  })

  it('finishes the run when the music ends, counting the pass', () => {
    const ended = practiceReducer(playing, { type: 'end' })
    expect(ended).toMatchObject({ playing: false, outcome: 'finished', passes: 1 })
    expect(practiceReducer(ended, { type: 'play' })).toMatchObject({
      playing: true,
      outcome: 'waiting',
      beatGroup: 0,
    })
  })

  it('brings no result of an earlier Wait pass with it', () => {
    const waited = [60, 62, 64].reduce(
      (state, key) => practiceReducer(state, { type: 'noteOn', midi: midi(key) }),
      practiceReducer(initialPractice(SONG, 'wait', 'both'), { type: 'play' }),
    )
    const passed = practiceReducer(waited, { type: 'advance', arrival: waited.arrival })
    expect(passed).toMatchObject({ passes: 1, lastPassSlips: {} })
    const tapping = practiceReducer(passed, {
      type: 'configure',
      performance: SONG,
      mode: 'rhythm',
      hands: 'both',
      loop: null,
    })
    const ended = practiceReducer(practiceReducer(tapping, { type: 'play' }), { type: 'end' })
    expect(ended).toMatchObject({ passes: 2, lastPassSlips: null, lastPassPauses: null })
  })

  it('only stops a listening pass when its music ends', () => {
    const listening = practiceReducer(initialPractice(SONG, 'listen', 'both'), { type: 'play' })
    expect(practiceReducer(listening, { type: 'end' })).toMatchObject({
      playing: false,
      outcome: 'waiting',
      passes: 0,
    })
  })

  it('goes back to the start when a listening pass ends, so Play begins again there', () => {
    const listening = practiceReducer(initialPractice(SONG, 'listen', 'both'), { type: 'play' })
    const atLast = practiceReducer(listening, { type: 'reach', beatGroup: 2 })
    expect(practiceReducer(atLast, { type: 'end' }).beatGroup).toBe(0)
  })
})

describe('the part a rhythm run judges', () => {
  const song = tappedLine('C5@0 C3@1/lh')
  const [right, left] = song.notes
  it('is every note when both hands are practised, else the chosen hand', () => {
    if (!right || !left) throw new Error('no notes')
    expect([right, left].map(tappedBy({ hands: 'both', mine: null }))).toEqual([true, true])
    expect([right, left].map(tappedBy({ hands: 'lh', mine: null }))).toEqual([false, true])
  })
})

it('counts every run that comes to the end, also one begun further on', () => {
  const play = (state: PracticeState) => practiceReducer(state, { type: 'play' })
  const answer = (state: PracticeState, key: number) => {
    const played = practiceReducer(state, { type: 'noteOn', midi: midi(key) })
    return practiceReducer(played, { type: 'advance', arrival: played.arrival })
  }
  const whole = [60, 62, 64].reduce(answer, play(initialPractice(SONG, 'wait', 'both')))
  const jumped = practiceReducer(play(whole), { type: 'jumpToBeatGroup', beatGroup: 2 })
  const second = answer(jumped, 64)
  expect(
    [whole, second].map(({ outcome, finishes, passes }) => [outcome, finishes, passes]),
  ).toEqual([
    ['finished', 1, 1],
    ['finished', 2, 1],
  ])
})

describe('going on past the last note', () => {
  const next = (state: PracticeState) => practiceReducer(state, { type: 'next' })

  it('stays there while nothing was played', () => {
    const end = next(next(next(next(initialPractice(SONG, 'wait', 'rh')))))
    expect(end).toMatchObject({ beatGroup: 2, outcome: 'waiting', finishes: 0 })
  })
})

import { describe, expect, it } from 'vitest'
import { tappedLine } from '@/shared/lib/exercise/testing'
import { midi } from '@piano/music'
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

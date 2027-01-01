import { describe, expect, it } from 'vitest'
import { TICKS_PER_BEAT, midi } from '@piano/music'
import type { Performance } from '@piano/music/arrangement'
import { keepBars, takeWrittenBar, writtenBars } from './bars'
import { feedbackOf } from './feedback'
import { takeId, type Take } from './types'

const BAR = 4 * TICKS_PER_BEAT
const KEYS = [60, 62, 64] as const

type Song = Pick<Performance, 'notes' | 'bars'>

function songOf(order: readonly number[], unfolded: boolean): Song {
  return {
    bars: order.map((written, at) => ({
      startTick: at * BAR,
      beats: 4,
      section: 0,
      system: 0,
      chords: [],
      ...(unfolded ? { written } : {}),
    })),
    notes: order.map((written, at) => ({
      midi: midi(KEYS[written] ?? 60),
      spelled: { letter: 'C', accidental: 0 },
      startTick: at * BAR,
      durationTicks: BAR,
      hand: 'rh',
      velocity: 0.8,
    })),
  }
}

const PRINTED = songOf([0, 1, 2], false)
const PLAYED = songOf([0, 1, 0, 1, 2], true)

function takeOf(song: Song, from: number, keys: readonly number[]): Take {
  return {
    id: takeId(1),
    pieceId: 'my-1',
    made: 0,
    tempo: 120,
    meter: '4/4',
    fromBar: from + 1,
    written: writtenBars(song.bars, from, keys.length),
    length: keys.length * 2000,
    bars: Array.from({ length: keys.length + 1 }, (_, line) => line * 2000),
    notes: keys.map((key, at) => ({ midi: midi(key), at: at * 2000, held: 1900, velocity: 80 })),
    pedals: [],
  }
}

describe('a take stopped in the middle of a bar', () => {
  const stopped: Take = { ...takeOf(PRINTED, 0, [60, 62, 64]), length: 4040 }

  it('is judged on what was recorded', () => {
    const take = { ...stopped, notes: stopped.notes.slice(0, 2) }
    expect(feedbackOf(PRINTED, take)).toMatchObject({ percent: 100, counts: { missed: 0 } })
  })

  it('still counts a note struck just before the stop', () => {
    expect(feedbackOf(PRINTED, stopped).counts.right).toBe(3)
  })
})

it('gives no score where the bars recorded ask for nothing', () => {
  const take = takeOf(PRINTED, 0, [60])
  expect(feedbackOf({ ...PRINTED, notes: [] }, take).percent).toBeNull()
})

describe('some bars kept of a take', () => {
  const take = takeOf(PRINTED, 0, [60, 62, 64])
  const early = {
    ...take,
    notes: take.notes.map((note, at) => (at ? { ...note, at: at * 2000 - 30 } : note)),
  }
  const struck = (each: Take) => each.notes.map(({ midi: key, at }) => [key, at])

  it('takes a downbeat struck early with the bar it opens', () => {
    expect(struck(keepBars(early, 1, 1))).toEqual([[62, 0]])
    expect(struck(keepBars(early, 0, 0))).toEqual([[60, 0]])
  })
})

describe('a take of a song with a repeat', () => {
  it.each([
    ['played through it, judged as played', takeOf(PLAYED, 0, [60, 62, 60, 62, 64]), PLAYED],
    ['played from the second time on', takeOf(PLAYED, 2, [60, 62, 64]), PLAYED],
    ['recorded in the editor, judged as played', takeOf(PRINTED, 1, [62, 64]), PLAYED],
    ['played through it, judged as printed', takeOf(PLAYED, 0, [60, 62, 60, 62, 64]), PRINTED],
  ])('%s is right', (_, take, song) => {
    const { percent, notes } = feedbackOf(song, take)
    expect([percent, notes.length]).toEqual([100, take.notes.length])
  })

  it('numbers its bars as printed, and still does when cut', () => {
    const take = takeOf(PLAYED, 1, [62, 60, 62, 64])
    const numbers = (each: Take) => each.bars.slice(1).map((_, at) => takeWrittenBar(each, at) + 1)
    expect(numbers(take)).toEqual([2, 1, 2, 3])
    expect(numbers(keepBars(take, 1, 2))).toEqual([1, 2])
  })
})

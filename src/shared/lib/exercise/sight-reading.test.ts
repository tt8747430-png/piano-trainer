import { describe, expect, it } from 'vitest'
import { noteFingers } from '@piano/music/arrangement'
import {
  intervalBetween,
  noteName,
  parseKey,
  pitchClassOf,
  TICKS_PER_BEAT,
  type Key,
} from '@piano/music'
import { SIGHT_READING_LEVELS, sightReading, type SightReadingChoice } from './sight-reading'

function keyOf(name: string): Key {
  const key = parseKey(name)
  if (!key) throw new RangeError(`${name} is not a key`)
  return key
}

const EASY: SightReadingChoice = {
  level: 1,
  key: keyOf('C'),
  beats: 4,
  bars: 8,
  hands: 'both',
  piece: 1,
}

const PIECES = Array.from({ length: 40 }, (_, i) => i + 1)
const KEYS = ['C', 'G', 'F#', 'Db', 'B', 'Am', 'C#m', 'Ebm'].map(keyOf)

const every = (change: Partial<SightReadingChoice>) =>
  PIECES.map((piece) => sightReading({ ...EASY, ...change, piece }))

describe('music to read at sight', () => {
  it('is the same for the same number and new for another', () => {
    expect(sightReading(EASY)).toEqual(sightReading(EASY))
    expect(sightReading({ ...EASY, piece: 2 }).notes).not.toEqual(sightReading(EASY).notes)
  })

  it.each(SIGHT_READING_LEVELS)('fills its bars and ends on the key note at level %i', (level) => {
    for (const key of KEYS)
      for (const beats of [2, 3, 4] as const)
        for (const { notes, bars, totalTicks } of every({ level, key, beats, bars: 4 })) {
          expect(bars).toHaveLength(4)
          expect(totalTicks).toBe(4 * beats * TICKS_PER_BEAT)
          const last = Math.max(...notes.map((each) => each.startTick + each.durationTicks))
          expect(last).toBe(totalTicks)
          const top = notes.filter((each) => each.startTick + each.durationTicks === last)
          const sung = top.reduce((a, b) => (a.midi > b.midi ? a : b))
          expect(sung.midi % 12).toBe(pitchClassOf(key.tonic))
          for (const each of notes) expect(each.midi).toBeGreaterThanOrEqual(36)
          for (const each of notes) expect(each.midi).toBeLessThanOrEqual(84)
        }
  })

  it('gives one hand at a time five neighbouring notes at level 1', () => {
    for (const { notes } of every({})) {
      for (const hand of ['rh', 'lh'] as const) {
        const own = notes.filter((each) => each.hand === hand).map((each) => each.midi)
        expect(own.length).toBeGreaterThan(0)
        expect(Math.max(...own) - Math.min(...own)).toBeLessThanOrEqual(7)
      }
      expect(new Set(notes.map((each) => each.startTick)).size).toBe(notes.length)
    }
  })

  it.each([2, 3, 4, 5] as const)('keeps the hands off each other’s keys at level %i', (level) => {
    for (const key of KEYS)
      for (const { notes } of every({ level, key })) {
        const midis = (hand: string) => notes.filter((n) => n.hand === hand).map((n) => n.midi)
        expect(Math.max(...midis('lh'))).toBeLessThan(Math.min(...midis('rh')))
      }
  })

  it('writes for the chosen hand alone', () => {
    for (const level of SIGHT_READING_LEVELS)
      for (const hands of ['rh', 'lh'] as const)
        for (const { notes } of every({ level, hands }))
          expect(new Set(notes.map((each) => each.hand))).toEqual(new Set([hands]))
  })

  it('moves by step from a note outside the chord', () => {
    for (const { notes } of every({ level: 2, hands: 'rh' })) {
      const line = notes.map((each) => each.midi)
      for (const [i, midi] of line.entries())
        expect(Math.abs(midi - (line[i + 1] ?? midi))).toBeLessThanOrEqual(7)
    }
  })

  it.each([1, 2] as const)('keeps one finger on each key at level %i', (level) => {
    for (const key of KEYS)
      for (const { notes } of every({ level, key })) {
        const fingers = noteFingers(notes)
        for (const hand of ['rh', 'lh']) {
          const own = notes.filter((each) => each.hand === hand)
          const pairs = new Set(own.map((each) => `${each.midi}:${fingers.get(each)}`))
          expect(pairs.size).toBe(new Set(own.map((each) => each.midi)).size)
        }
      }
  })

  it.each([3, 4, 5] as const)('sings in a minor key without awkward steps at level %i', (level) => {
    const awkward = ['Am', 'C#m', 'Ebm'].map(keyOf).flatMap((key) =>
      every({ level, key, hands: 'lh' }).flatMap(({ notes }) =>
        notes.slice(1).flatMap((note, i) => {
          const before = notes[i]
          if (!before) return []
          const [low, high] = before.midi < note.midi ? [before, note] : [note, before]
          const { steps, semitones } = intervalBetween(low.spelled, high.spelled)
          const augmentedOrDiminished = [
            [1, 3],
            [3, 4],
            [4, 8],
            [6, 9],
          ].some(([s, t]) => s === steps && t === semitones)
          const wide = high.midi - low.midi > 12
          return augmentedOrDiminished || wide
            ? [`${noteName(before.spelled)}${before.midi} ${noteName(note.spelled)}${note.midi}`]
            : []
        }),
      ),
    )
    expect(awkward).toEqual([])
  })
})

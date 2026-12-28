import { expect, it } from 'vitest'
import { midi, TICKS_PER_BEAT } from '@piano/music'
import { followerAt, followNote, reachedTick, soundsAt } from './tempo-follower'

const C = midi(60)
const D = midi(62)
const E = midi(64)
const G = midi(67)
const BEAT = TICKS_PER_BEAT
const SECOND = 60

const scale = [C, D, E, G].map((key, beat) => ({ tick: beat * BEAT, keys: [key] }))
const play = (
  onsets: Parameters<typeof followerAt>[0],
  tempo: number,
  notes: readonly (readonly [key: typeof C, at: number])[],
) =>
  notes.reduce(
    (now, [key, at]) => followNote(now, key, at),
    followerAt(onsets, tempo, { tick: 0, time: 0 }),
  )

it('stands still until the first note is played', () => {
  expect(reachedTick(followerAt(scale, SECOND, { tick: 0, time: 0 }), 100)).toBe(0)
})

it('runs at the set tempo from the first note', () => {
  expect(reachedTick(play(scale, SECOND, [[C, 10]]), 10.5)).toBeCloseTo(BEAT / 2)
})

it('waits at the next note until it is played', () => {
  expect(reachedTick(play(scale, SECOND, [[C, 10]]), 14)).toBe(BEAT)
})

it.each([
  ['slower', 1.25],
  ['faster', 0.8],
])('moves towards a %s player and never past them', (_, beat) => {
  const at = play(scale, SECOND, [
    [C, 0],
    [D, beat],
    [E, 2 * beat],
  ])
  const next = soundsAt(at, 3 * BEAT) - 2 * beat
  expect(Math.abs(next - beat)).toBeLessThan(Math.abs(1 - beat))
  expect((next - 1) * (beat - next)).toBeGreaterThan(0)
})

it('takes a chord played one key after another as one place', () => {
  const chords = [
    { tick: 0, keys: [C, E, G] },
    { tick: BEAT, keys: [D] },
  ]
  const at = play(chords, SECOND, [
    [C, 0],
    [E, 0.03],
    [G, 0.06],
  ])
  expect(reachedTick(at, 0.5)).toBeCloseTo(BEAT / 2)
})

it('goes on from the note played when one before it was left out', () => {
  const at = play(scale, SECOND, [
    [C, 0],
    [E, 2],
  ])
  expect(reachedTick(at, 2)).toBe(2 * BEAT)
})

it('is not moved by a wrong note', () => {
  const right = play(scale, SECOND, [[C, 0]])
  expect(followNote(right, midi(61), 0.4)).toBe(right)
})

it('keeps its tempo after a long pause', () => {
  const at = play(scale, SECOND, [
    [C, 0],
    [D, 9],
  ])
  expect(soundsAt(at, 2 * BEAT) - 9).toBeCloseTo(1)
})

it('plays an introduction at the set tempo, then waits for the first note', () => {
  const late = [{ tick: 4 * BEAT, keys: [C] }]
  const intro = followerAt(late, SECOND, { tick: 0, time: 10 })
  expect(reachedTick(intro, 12)).toBeCloseTo(2 * BEAT)
  expect(soundsAt(intro, 3 * BEAT)).toBeCloseTo(13)
  expect(reachedTick(intro, 30)).toBe(4 * BEAT)
})

it('is not carried past two places by one stray note', () => {
  const right = play(scale, SECOND, [[C, 0]])
  expect(followNote(right, G, 0.4)).toBe(right)
})

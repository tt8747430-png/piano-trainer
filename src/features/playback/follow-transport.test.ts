import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { midi } from '@piano/music'
import { tappedLine } from '@/shared/lib/exercise/testing'
import type { Sound } from '@/shared/lib/schedule'
import { startFollowing } from './follow-transport'

const SONG = tappedLine('C3@0/lh C5@0/rh D3@1/lh E3@2/lh D5@2/rh F3@3/lh')

let played: { key: number; at: number }[] = []
let clicked: number[] = []
let clicking = false
const audio = {
  now: () => Date.now() / 1000,
  play: (sounds: readonly Sound[], at = 0) => {
    for (const sound of sounds) {
      if (sound.kind === 'note') played.push({ key: sound.midi, at })
      if (sound.kind === 'click') clicked.push(at)
    }
    return { from: at, until: at }
  },
  stop: () => undefined,
}
const on = { reach: vi.fn(), tempo: vi.fn(), end: vi.fn() }

const begin = (again = false, song = SONG) =>
  startFollowing(
    audio,
    song,
    {
      tempo: 60,
      practised: (note) => note.hand === 'rh',
      heard: () => ({ rh: false, lh: true, staff: true }),
      passage: { from: 0, to: song.totalTicks },
      from: 0,
      again,
      clicking: () => clicking,
    },
    on,
  )
const keys = () => played.map(({ key }) => key)

beforeEach(() => {
  vi.useFakeTimers({ now: 0 })
  played = []
  clicked = []
  clicking = false
  vi.clearAllMocks()
})
afterEach(() => void vi.useRealTimers())

it('is silent until the player begins, then plays with them', () => {
  const following = begin()
  vi.advanceTimersByTime(5000)
  expect(keys()).toEqual([])
  following.note(midi(72), 5)
  expect(keys()).toEqual([48])
  vi.advanceTimersByTime(1100)
  expect(keys()).toEqual([48, 50])
  expect(played[1]?.at).toBeCloseTo(6)
})

it('waits where the player has a note, and ends after the last bar', () => {
  const following = begin()
  following.note(midi(72), 0)
  vi.advanceTimersByTime(8000)
  expect(keys()).toEqual([48, 50])
  following.note(midi(74), 8)
  expect(keys()).toEqual([48, 50, 52])
  vi.advanceTimersByTime(6000)
  expect(keys()).toEqual([48, 50, 52, 53])
  expect(on.end).toHaveBeenCalledOnce()
})

it('goes to the note it waits for, once its beat has come', () => {
  const following = begin(true)
  following.note(midi(72), 0)
  vi.advanceTimersByTime(1900)
  expect(on.reach).toHaveBeenLastCalledWith(1)
  vi.advanceTimersByTime(5000)
  expect(on.reach).toHaveBeenLastCalledWith(2)
  expect(on.reach).toHaveBeenCalledTimes(3)
  following.note(midi(74), 7)
  vi.advanceTimersByTime(8000)
  expect(on.reach).toHaveBeenLastCalledWith(0)
})

it('leaves out what the player jumped over', () => {
  const following = begin()
  following.note(midi(72), 0)
  vi.advanceTimersByTime(400)
  following.note(midi(74), 0.4)
  expect(keys()).toEqual([48, 52])
})

it('begins a loop again and waits for its first note', () => {
  const following = begin(true)
  following.note(midi(72), 0)
  vi.advanceTimersByTime(2000)
  following.note(midi(74), 2)
  vi.advanceTimersByTime(8000)
  expect(on.end).not.toHaveBeenCalled()
  expect(keys()).toEqual([48, 50, 52, 53])
  following.note(midi(72), 10)
  expect(keys()).toEqual([48, 50, 52, 53, 48])
})

it('clicks on the beats at the player’s pace, waits with them, and can be turned off meanwhile', () => {
  clicking = true
  const following = begin()
  vi.advanceTimersByTime(3000)
  expect(clicked).toEqual([])
  following.note(midi(72), 3)
  vi.advanceTimersByTime(5000)
  expect(clicked).toEqual([3, 4])
  following.note(midi(74), 8)
  expect(clicked).toEqual([3, 4, 8])
  clicking = false
  vi.advanceTimersByTime(6000)
  expect(clicked).toEqual([3, 4, 8])
})

it.each([
  ['a tied note', { heldFrom: 0 }],
  ['a silent note', { silent: true }],
] as const)('does not wait for %s', (_what, marks) => {
  const song = {
    ...SONG,
    notes: SONG.notes.map((note) => (note.midi === 74 ? { ...note, ...marks } : note)),
  }
  begin(false, song).note(midi(72), 0)
  vi.advanceTimersByTime(3100)
  expect(keys()).toEqual([48, 50, 52, 53])
})

it('keeps to the tempo the music changes to', () => {
  const slow = { tick: 0, until: SONG.totalTicks, factor: 0.5 }
  const following = begin(false, { ...SONG, liveTempo: [slow] })
  following.note(midi(72), 0)
  vi.advanceTimersByTime(2100)
  expect(keys()).toEqual([48, 50])
  expect(played[1]?.at).toBeCloseTo(2)
  expect(following.tickAt(2)).toBeCloseTo(SONG.beatGroups[1]?.tick ?? 0)
})

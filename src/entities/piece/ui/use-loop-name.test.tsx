import { expect, it } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import { beatsToTicks } from '@piano/music'
import { useLoopName } from './use-loop-name'

await allLocalesReady()

const song = (beats: readonly number[]) => ({
  meter: '3/4' as const,
  bars: beats.map((each, at) => ({
    beats: each,
    startTick: beatsToTicks(beats.slice(0, at).reduce((sum, before) => sum + before, 0)),
    section: 0,
    system: 0,
    chords: [],
  })),
})
const UPBEAT = song([1, 3, 3, 3])
const WHOLE = song([3, 3, 3])

it.each([
  ['the upbeat alone', UPBEAT, { first: 0, last: 0 }, 'Pickup'],
  ['a loop from the upbeat', UPBEAT, { first: 0, last: 2 }, 'Bars 1–2 with the pickup'],
  ['the same loop without it', UPBEAT, { first: 1, last: 2 }, 'Bars 1–2'],
  ['a song with no upbeat', WHOLE, { first: 0, last: 1 }, 'Bars 1–2'],
])('names %s', async (_, performance, loop, name) => {
  const { result } = await renderHook(() => useLoopName(performance))
  expect(result.current(loop)).toBe(name)
})

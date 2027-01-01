import { useState } from 'react'
import { expect, it, vi } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import type { ChartPiece } from '@/entities/piece'
import { useMovements } from './use-movements'

const oneMovement: ChartPiece = {
  id: 'sonatina',
  kind: 'song',
  title: 'Sonatina',
  key: 'C',
  meter: '4/4',
  tempo: 120,
  pattern: 'r1',
  lines: ['{verse} C'],
}

const first: ChartPiece = {
  ...oneMovement,
  flow: {
    id: 'f1',
    title: 'Allegro',
    before: [],
    after: [
      {
        id: 'f2',
        title: 'Andante',
        music: { key: 'F', meter: '3/4', tempo: 80, pattern: 'r1', lines: ['{verse} F'] },
      },
    ],
  },
}

const last: ChartPiece = {
  ...oneMovement,
  flow: {
    id: 'f2',
    title: 'Andante',
    before: [
      {
        id: 'f1',
        title: 'Allegro',
        music: { key: 'C', meter: '4/4', tempo: 120, pattern: 'r1', lines: ['{verse} C'] },
      },
    ],
    after: [],
  },
}

it.each([
  ['a first movement', first, false, { movement: 'f2', song: 0, playsOn: true }],
  ['the last movement', last, false, { movement: undefined, song: 1, playsOn: true }],
  ['a song in one movement', oneMovement, false, { movement: undefined, song: 1, playsOn: true }],
  ['a song being recorded', oneMovement, true, { movement: undefined, song: 0, playsOn: false }],
])('goes on after %s', async (_, piece, recording, expected) => {
  const setSearch = vi.fn<Parameters<typeof useMovements>[1]>()
  const nextSong = vi.fn()
  const set = vi.fn()
  const { rerender } = await renderHook(
    (timesThrough = 0) =>
      useMovements(piece, setSearch, {
        tempo: undefined,
        practice: { state: { playing: false }, play: vi.fn() },
        playsOn: { on: false, set },
        timesThrough,
        recording,
        nextSong,
      }),
    { initialProps: 0 },
  )
  await rerender(1)
  expect({
    movement: setSearch.mock.calls[0]?.[0].flow,
    song: nextSong.mock.calls.length,
    playsOn: set.mock.calls.some(([on]) => on === true),
  }).toEqual(expected)
})

it.each([
  ['starts the next song after the pause', [], 1],
  ['leaves it still once the learner has played and paused it', [true, false], 0],
])('%s', async (_, pressed, starts) => {
  vi.useFakeTimers()
  const play = vi.fn()
  const { rerender, unmount } = await renderHook(
    (playing = false) => {
      const [on, set] = useState(true)
      return useMovements(oneMovement, vi.fn(), {
        tempo: undefined,
        practice: { state: { playing }, play },
        playsOn: { on, set },
        timesThrough: 0,
        recording: false,
        nextSong: undefined,
      })
    },
    { initialProps: false },
  )
  for (const playing of pressed) await rerender(playing)
  vi.advanceTimersByTime(2500)
  expect(play).toHaveBeenCalledTimes(starts)
  await unmount()
  vi.useRealTimers()
})

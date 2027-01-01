import type { ReactNode } from 'react'
import { expect, it } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import { createWebAudioOutput, type AudioOutput, type PlayHandle } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { ServicesProvider } from '@/shared/lib/services'
import { symbolsRow } from '../model/chord-row'
import { useProgression } from './use-progression'

const LENGTH = 4

function clockedAudio() {
  let now = 0
  let playing: PlayHandle | null = null
  const started: number[] = []
  const listeners = new Set<() => void>()
  const tell = () => listeners.forEach((listener) => listener())
  const audio: AudioOutput = {
    ...createWebAudioOutput(),
    unlock: () => Promise.resolve(),
    soundsReady: () => Promise.resolve(),
    need: () => Promise.resolve(),
    now: () => now,
    play: () => {
      playing = { from: now, until: now + LENGTH }
      started.push(now)
      tell()
      return playing
    },
    stop: () => {
      playing = null
      tell()
    },
    isPlaying: (play) => play === playing,
    onSounding: (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
  }
  const reach = (time: number) => {
    now = time
    if (playing && playing.until <= now) playing = null
    tell()
  }
  return { audio, started, reach }
}

const CHORDS = symbolsRow(['C', 'G'])

async function loopingRow() {
  const clock = clockedAudio()
  const services = { audio: clock.audio, midi: null, arranger: createWebArranger() }
  const { result, act } = await renderHook(
    () => useProgression({ chords: CHORDS, onShow: () => undefined }),
    {
      wrapper: ({ children }: { children: ReactNode }) => (
        <ServicesProvider services={services}>{children}</ServicesProvider>
      ),
    },
  )
  await act(() => result.current.onLoop())
  await act(() => result.current.onPlay())
  await expect.poll(() => result.current.playing).toBe('row')
  return { ...clock, result, act }
}

it('plays a repeating row again each time it ends', async () => {
  const { act, reach, started } = await loopingRow()
  await act(() => reach(LENGTH))
  await expect.poll(() => started).toEqual([0, LENGTH])
  await act(() => reach(2 * LENGTH))
  await expect.poll(() => started).toEqual([0, LENGTH, 2 * LENGTH])
})

it.each([
  ['it is stopped', 'own'],
  ['something else on the page is played', 'other'],
] as const)('does not start a repeating row again when %s', async (_, by) => {
  const { act, audio, reach, result, started } = await loopingRow()
  await act(() => reach(1))
  await act(() => {
    if (by === 'own') return result.current.onPlay()
    audio.stop()
    audio.play([])
  })
  await act(() => new Promise((done) => setTimeout(done, 50)))
  expect(started).toEqual(by === 'own' ? [0] : [0, 1])
  expect(result.current.playing).toBeNull()
})

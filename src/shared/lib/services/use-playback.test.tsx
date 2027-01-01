import type { ReactNode } from 'react'
import { expect, it, vi } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import { midi } from '@piano/music'
import { createWebAudioOutput, type AudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { ServicesProvider } from './ServicesProvider'
import { usePlayback } from './use-playback'

it('does not start a play that was stopped while its sounds were loading', async () => {
  const loaded: (() => void)[] = []
  const play = vi.fn(() => ({ from: 0, until: 1 }))
  const audio: AudioOutput = {
    ...createWebAudioOutput(),
    unlock: () => Promise.resolve(),
    soundsReady: () => Promise.resolve(),
    need: () =>
      new Promise((done) => {
        loaded.push(done)
      }),
    play,
  }
  const services = { audio, midi: null, arranger: createWebArranger() }
  const { result, act } = await renderHook(() => usePlayback<'heard'>(), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <ServicesProvider services={services}>{children}</ServicesProvider>
    ),
  })
  await act(() =>
    result.current.start('heard', [
      { kind: 'note', midi: midi(60), at: 0, duration: 1, velocity: 0.5 },
    ]),
  )
  await act(() => result.current.stop())
  await act(() => loaded[0]?.())
  expect(play).not.toHaveBeenCalled()
  await act(() =>
    result.current.start('heard', [
      { kind: 'note', midi: midi(60), at: 0, duration: 1, velocity: 0.5 },
    ]),
  )
  await act(() => loaded[1]?.())
  expect(play).toHaveBeenCalledOnce()
})

it('stops only the play that was named', async () => {
  const stopped = vi.fn()
  const handle = { from: 0, until: 1 }
  const audio: AudioOutput = {
    ...createWebAudioOutput(),
    unlock: () => Promise.resolve(),
    soundsReady: () => Promise.resolve(),
    need: () => Promise.resolve(),
    play: () => handle,
    isPlaying: (play) => play === handle,
    stop: stopped,
  }
  const services = { audio, midi: null, arranger: createWebArranger() }
  const { result, act } = await renderHook(() => usePlayback<'run' | 'chosen'>(), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <ServicesProvider services={services}>{children}</ServicesProvider>
    ),
  })
  await act(async () => result.current.start('chosen', []))
  stopped.mockClear()
  await act(() => result.current.stop('run'))
  expect(stopped).not.toHaveBeenCalled()
  await act(async () => result.current.start('run', []))
  stopped.mockClear()
  await act(() => result.current.stop('run'))
  expect(stopped).toHaveBeenCalledOnce()
})

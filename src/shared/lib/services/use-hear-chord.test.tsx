import type { ReactNode } from 'react'
import { expect, it, vi } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import { midi, type Midi } from '@piano/music'
import { createWebAudioOutput, type AudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { ServicesProvider } from './ServicesProvider'
import { useHearChord } from './use-hear-chord'

const C = [60, 64, 67].map(midi)
const F = [60, 65, 69].map(midi)

it('plays the chord now shown, though the one before it is still sounding', async () => {
  const play = vi.fn<AudioOutput['play']>(() => ({ from: 0, until: 1 }))
  const audio: AudioOutput = {
    ...createWebAudioOutput(),
    unlock: () => Promise.resolve(),
    soundsReady: () => Promise.resolve(),
    need: () => Promise.resolve(),
    isPlaying: () => true,
    play,
  }
  const services = { audio, midi: null, arranger: createWebArranger() }
  const { result, act, rerender } = await renderHook(
    (keys: readonly Midi[] = C) => useHearChord(keys),
    {
      wrapper: ({ children }: { children: ReactNode }) => (
        <ServicesProvider services={services}>{children}</ServicesProvider>
      ),
    },
  )
  await act(() => result.current.toggle())
  await expect.poll(() => result.current.playing).toBe(true)
  await rerender(F)
  expect(result.current.playing).toBe(false)
  await act(() => result.current.toggle())
  await expect.poll(() => play.mock.calls.length).toBe(2)
  await expect.poll(() => result.current.playing).toBe(true)
})

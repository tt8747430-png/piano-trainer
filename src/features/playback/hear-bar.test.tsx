import { act, type ReactNode } from 'react'
import { expect, it } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import { midi } from '@piano/music'
import { createWebAudioOutput, type AudioOutput, type PlayHandle } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { tappedLine } from '@/shared/lib/exercise/testing'
import type { Sound } from '@/shared/lib/schedule'
import { ServicesProvider } from '@/shared/lib/services'
import { usePractice } from './use-practice'

const SONG = tappedLine('C3@0/lh C5@0/rh D5@2/rh E5@4/rh F5@6/rh')
const C5 = midi(72)
const D5 = midi(74)

function pretendAudio() {
  const listeners = new Set<() => void>()
  const heard: number[][] = []
  const clock = { now: 0 }
  let playing: PlayHandle | null = null
  const sound = (next: PlayHandle | null) => {
    playing = next
    for (const listener of listeners) listener()
  }
  const audio: AudioOutput = {
    ...createWebAudioOutput(),
    unlock: async () => undefined,
    soundsReady: async () => undefined,
    need: async () => undefined,
    now: () => clock.now,
    play: (sounds: readonly Sound[], at = 0) => {
      heard.push(sounds.flatMap((each) => (each.kind === 'note' ? [each.midi] : [])))
      const handle = { from: at, until: at + 4 }
      sound(handle)
      return handle
    },
    stop: () => sound(null),
    isPlaying: (play) => play === playing,
    onSounding: (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
  }
  return { audio, heard, clock }
}

it('plays the bar in hand for the practised hand, then waits again and counts no pause', async () => {
  const { audio, heard, clock } = pretendAudio()
  const services = { audio, midi: null, arranger: createWebArranger() }
  const { result } = await renderHook(
    () =>
      usePractice(SONG, {
        mode: 'wait',
        hands: 'rh',
        tempo: 60,
        ownTempo: 60,
        speedTraining: false,
        swing: 'straight',
        loop: null,
        metronome: false,
        countIn: false,
        rest: 0,
        recording: null,
        mix: {},
        latency: {},
      }),
    {
      wrapper: ({ children }: { children: ReactNode }) => (
        <ServicesProvider services={services}>{children}</ServicesProvider>
      ),
    },
  )
  await act(async () => result.current.play())
  await act(async () => result.current.hearBar())
  expect(heard).toEqual([[C5, D5]])
  expect(result.current.hearing).toBe(true)
  clock.now = 10
  await act(async () => result.current.press(C5, null))
  expect(result.current.hearing).toBe(false)
  expect(result.current.state.outcome).toBe('correct')
  expect(result.current.state.pauses).toEqual({})
})

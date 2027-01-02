import type { ReactNode } from 'react'
import { renderHook } from 'vitest-browser-react'
import type { Performance } from '@piano/music/arrangement'
import {
  createWebAudioOutput,
  type AudioOutput,
  type PlayHandle,
  type SoundGain,
} from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import type { Sound } from '@/shared/lib/schedule'
import { ServicesProvider } from '@/shared/lib/services'
import { usePractice, type PracticeSetup } from '../use-practice'

export function pretendAudio() {
  const listeners = new Set<() => void>()
  const heard: number[][] = []
  const gains: number[] = []
  const notes: { readonly key: number; readonly at: number }[] = []
  const clicks: number[] = []
  const clock = { now: 0 }
  const playing = new Set<PlayHandle>()
  const changed = () => {
    for (const listener of listeners) listener()
  }
  const audio: AudioOutput = {
    ...createWebAudioOutput(),
    unlock: async () => undefined,
    soundsReady: async () => undefined,
    need: async () => undefined,
    now: () => clock.now,
    audioTimeAt: () => clock.now,
    play: (sounds: readonly Sound[], at = 0, gain: SoundGain = () => 1) => {
      gains.push(...sounds.map(gain))
      notes.push(
        ...sounds.flatMap((each) =>
          each.kind === 'note' ? [{ key: each.midi, at: at + each.at }] : [],
        ),
      )
      clicks.push(...sounds.flatMap((each) => (each.kind === 'click' ? [at + each.at] : [])))
      heard.push(sounds.flatMap((each) => (each.kind === 'note' ? [each.midi] : [])))
      const handle = { from: at, until: at + 4 }
      if (sounds.length > 0) playing.add(handle)
      changed()
      return handle
    },
    stop: () => {
      playing.clear()
      changed()
    },
    isPlaying: (play) => playing.has(play),
    onSounding: (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
  }
  return { audio, heard, gains, notes, clicks, clock }
}

export async function practising(
  audio: AudioOutput,
  performance: Performance,
  setup: Partial<PracticeSetup> = {},
) {
  const services = { audio, midi: null, arranger: createWebArranger() }
  const { result, unmount, rerender } = await renderHook(
    (changed: Partial<PracticeSetup> = {}) =>
      usePractice(performance, {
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
        ...setup,
        ...changed,
      }),
    {
      wrapper: ({ children }: { children: ReactNode }) => (
        <ServicesProvider services={services}>{children}</ServicesProvider>
      ),
    },
  )
  return { practice: result, unmount, change: rerender }
}

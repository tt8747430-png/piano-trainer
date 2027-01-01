import { act, type ReactNode } from 'react'
import { expect, it } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import { midi } from '@piano/music'
import type { Performance } from '@piano/music/arrangement'
import {
  createWebAudioOutput,
  type AudioOutput,
  type PlayHandle,
  type SoundGain,
} from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { tappedLine } from '@/shared/lib/exercise/testing'
import type { Sound } from '@/shared/lib/schedule'
import { ServicesProvider } from '@/shared/lib/services'
import type { Mix } from './mix'
import { usePractice } from './use-practice'

const SONG = tappedLine('C3@0/lh C5@0/rh D5@2/rh E5@4/rh F5@6/rh')
const C5 = midi(72)
const D5 = midi(74)

function pretendAudio() {
  const listeners = new Set<() => void>()
  const heard: number[][] = []
  const gains: number[] = []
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
    play: (sounds: readonly Sound[], at = 0, gain: SoundGain = () => 1) => {
      gains.push(...sounds.map(gain))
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
  return { audio, heard, gains, clock }
}

async function practising(audio: AudioOutput, mix: Mix = {}, played: Performance = SONG) {
  const services = { audio, midi: null, arranger: createWebArranger() }
  const { result, unmount } = await renderHook(
    () =>
      usePractice(SONG, {
        played,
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
        mix,
        latency: {},
      }),
    {
      wrapper: ({ children }: { children: ReactNode }) => (
        <ServicesProvider services={services}>{children}</ServicesProvider>
      ),
    },
  )
  return { result, unmount }
}

it('plays the bar in hand for the practised hand, then waits again and counts no pause', async () => {
  const { audio, heard, clock } = pretendAudio()
  const { result: practice } = await practising(audio)
  await act(async () => practice.current.play())
  await act(async () => practice.current.hearBar())
  expect(heard).toEqual([[C5, D5]])
  expect(practice.current.hearing).toBe(true)
  clock.now = 10
  await act(async () => practice.current.press(C5, null))
  expect(practice.current.hearing).toBe(false)
  expect(practice.current.state.outcome).toBe('correct')
  expect(practice.current.state.pauses).toEqual({})
})

it('sounds though the practised staff is turned down', async () => {
  const { audio, gains } = pretendAudio()
  const { result: practice } = await practising(audio, { treble: 0 })
  await act(async () => practice.current.hearBar())
  expect(gains).toEqual([1, 1])
})

it('is called off by a key played while its sounds load', async () => {
  const loading: (() => void)[] = []
  const { audio, heard } = pretendAudio()
  const { result: practice } = await practising({
    ...audio,
    need: () => new Promise<void>((loaded) => loading.push(loaded)),
  })
  await act(async () => practice.current.hearBar())
  await act(async () => practice.current.press(C5, null))
  await act(async () => loading.forEach((loaded) => loaded()))
  expect(heard).not.toContainEqual([C5, D5])
})

it('is called off by leaving while its sounds load', async () => {
  const loading: (() => void)[] = []
  const { audio, heard } = pretendAudio()
  const { result: practice, unmount } = await practising({
    ...audio,
    need: () => new Promise<void>((loaded) => loading.push(loaded)),
  })
  await act(async () => practice.current.hearBar())
  await unmount()
  await act(async () => loading.forEach((loaded) => loaded()))
  expect(heard).toEqual([])
})

it('leaves Play to begin when both are asked for while the sounds load', async () => {
  const { result: practice } = await practising(pretendAudio().audio)
  await act(async () => {
    practice.current.play()
    practice.current.hearBar()
  })
  expect(practice.current.state.playing).toBe(true)
})

it('turns to the bar played next or before, the second time through a repeat too', async () => {
  const music = tappedLine('C5@0/rh D5@4/rh C5@8/rh E5@12/rh')
  const repeated = {
    ...music,
    bars: music.bars.map((bar, index) => ({ ...bar, written: [0, 1, 0, 2][index] ?? index })),
  }
  const { result: practice } = await practising(pretendAudio().audio, {}, repeated)
  const bars: number[] = []
  for (const by of [1, 1, 1, 1, -1] as const) {
    await act(async () => practice.current.turnBar(by))
    bars.push(practice.current.ahead?.()[0] ?? -1)
  }
  expect(bars).toEqual([1, 0, 2, 2, 0])
})

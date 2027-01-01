import type { ReactNode } from 'react'
import { expect, it, vi } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { setMidi } from '@/features/playback'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { pretendKeyboard } from '@/shared/api/midi/testing/port'
import { ServicesProvider } from '@/shared/lib/services'
import { C_MAJOR, keyParam } from '@piano/music'
import { melodyMusic } from './melody-search'
import { usePlayerPedals } from './use-player-pedals'

const PLAY = 66
const NEXT = 67
const LOOP = 20
const HEAR = 21

const performance = melodyMusic({ level: 1, key: keyParam(C_MAJOR), bars: 2, piece: 1 })

it.each([
  ['a song at rest', false, false, { play: 1, stop: 0, turns: 1, loops: 1, heard: 1 }],
  ['a song that plays', true, false, { play: 0, stop: 1, turns: 1, loops: 1, heard: 1 }],
  ['a result', false, true, { play: 1, stop: 0, turns: 0, loops: 0, heard: 0 }],
])('steps on the pedals at %s', async (_, playing, playsOnly, expected) => {
  const keyboard = pretendKeyboard()
  const settings = createSettingsStore()
  setMidi(settings, {
    commands: { play: PLAY, next: NEXT, previous: null, loop: LOOP, hearBar: HEAR, undo: null },
  })
  const practice = { stop: vi.fn(), jumpToBeatGroup: vi.fn(), state: { playing, beatGroup: 0 } }
  const play = vi.fn()
  const loop = vi.fn()
  const hearBar = vi.fn()
  const pedals = { performance, practice, play, loop, hearBar, playsOnly }
  await renderHook(() => usePlayerPedals(pedals), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <ServicesProvider
        services={{
          audio: createWebAudioOutput(),
          midi: keyboard.port,
          arranger: createWebArranger(),
        }}
      >
        <SettingsStoreProvider store={settings}>{children}</SettingsStoreProvider>
      </ServicesProvider>
    ),
  })
  keyboard.step(PLAY)
  keyboard.step(NEXT)
  keyboard.step(LOOP)
  keyboard.step(HEAR)
  expect({
    play: play.mock.calls.length,
    stop: practice.stop.mock.calls.length,
    turns: practice.jumpToBeatGroup.mock.calls.length,
    loops: loop.mock.calls.length,
    heard: hearBar.mock.calls.length,
  }).toEqual(expected)
})

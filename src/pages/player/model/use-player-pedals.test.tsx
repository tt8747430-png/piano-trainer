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

const performance = melodyMusic({ level: 1, key: keyParam(C_MAJOR), bars: 2, piece: 1 })

it.each([
  ['a song at rest', false, false, { play: 1, stop: 0, turns: 1 }],
  ['a song that plays', true, false, { play: 0, stop: 1, turns: 1 }],
  ['a result', false, true, { play: 1, stop: 0, turns: 0 }],
])('steps on the pedals at %s', async (_, playing, playsOnly, expected) => {
  const keyboard = pretendKeyboard()
  const settings = createSettingsStore()
  setMidi(settings, { commands: { play: PLAY, next: NEXT, previous: null, undo: null } })
  const practice = { stop: vi.fn(), jumpToBeatGroup: vi.fn(), state: { playing, beatGroup: 0 } }
  const play = vi.fn()
  await renderHook(() => usePlayerPedals({ performance, practice, play, playsOnly }), {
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
  expect({
    play: play.mock.calls.length,
    stop: practice.stop.mock.calls.length,
    turns: practice.jumpToBeatGroup.mock.calls.length,
  }).toEqual(expected)
})

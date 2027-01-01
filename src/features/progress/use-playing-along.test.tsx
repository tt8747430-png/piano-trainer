import type { ReactNode } from 'react'
import { afterEach, expect, it, vi } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import { midi } from '@piano/music'
import { createProgressStore, ProgressStoreProvider } from '@/entities/progress'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { pretendKeyboard } from '@/shared/api/midi/testing/port'
import { createMemoryStorage } from '@/shared/lib'
import { ServicesProvider } from '@/shared/lib/services'
import { usePlayingAlong } from './use-playing-along'

afterEach(() => vi.restoreAllMocks())

it.each([
  ['notes played while the band plays', true, [0, 10, 20], 20],
  ['only the first 30 seconds of a silence', true, [0, 100], 30],
  ['nothing while the band is stopped', false, [0, 10, 20], 0],
  ['nothing when no key is played', true, [], 0],
])('counts %s', async (_, playing, notes, seconds) => {
  const clock = vi.spyOn(Date, 'now').mockReturnValue(1_000_000)
  const keyboard = pretendKeyboard()
  const store = createProgressStore({
    storage: createMemoryStorage(),
    otherTabs: new EventTarget(),
  })
  const services = {
    audio: createWebAudioOutput(),
    midi: keyboard.port,
    arranger: createWebArranger(),
  }
  await renderHook(() => usePlayingAlong(playing), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <ServicesProvider services={services}>
        <ProgressStoreProvider store={store}>{children}</ProgressStoreProvider>
      </ServicesProvider>
    ),
  })
  for (const at of notes) {
    clock.mockReturnValue(1_000_000 + at * 1000)
    keyboard.press(midi(60))
    keyboard.lift(midi(60))
  }
  window.dispatchEvent(new Event('pagehide'))
  const counted = Object.values(store.getState().seconds).reduce<number>(
    (sum, each) => sum + (each ?? 0),
    0,
  )
  expect(counted).toBe(seconds)
})

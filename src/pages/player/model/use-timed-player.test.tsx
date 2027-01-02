import type { ReactNode } from 'react'
import { afterEach, expect, it, vi } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import { exerciseOf } from '@/entities/exercise'
import { createProgressStore, ProgressStoreProvider } from '@/entities/progress'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { createMemoryStorage } from '@/shared/lib'
import { ServicesProvider } from '@/shared/lib/services'
import type { PracticeView } from '@/widgets/player'
import { keyParam, note } from '@piano/music'
import { melodyMusic } from './melody-search'
import { useExercisePlayer } from './use-exercise-player'
import { useHeardFirst } from './use-heard-first'

afterEach(() => vi.restoreAllMocks())

const nothing = () => undefined
const view = {
  mode: 'wait',
  speedTraining: false,
  hands: 'both',
  swing: 'straight',
} satisfies PracticeView
const melody = melodyMusic({ level: 1, key: keyParam({ tonic: note('C'), minor: false }), bars: 2 })

function keys() {
  const store = createProgressStore({
    storage: createMemoryStorage(),
    otherTabs: new EventTarget(),
  })
  const services = { audio: createWebAudioOutput(), midi: null, arranger: createWebArranger() }
  let now = 1_000_000
  vi.spyOn(Date, 'now').mockImplementation(() => now)
  return {
    wrapper: ({ children }: { children: ReactNode }) => (
      <ServicesProvider services={services}>
        <SettingsStoreProvider store={createSettingsStore()}>
          <ProgressStoreProvider store={store}>{children}</ProgressStoreProvider>
        </SettingsStoreProvider>
      </ServicesProvider>
    ),
    countedAfter: (seconds: number) => {
      now += seconds * 1000
      window.dispatchEvent(new Event('pagehide'))
      return Object.values(store.getState().seconds).reduce<number>(
        (sum, each) => sum + (each ?? 0),
        0,
      )
    },
  }
}

it('counts the time an exercise is played', async () => {
  const { wrapper, countedAfter } = keys()
  const { result, act } = await renderHook(
    () => useExercisePlayer(exerciseOf('scale'), view, nothing),
    { wrapper },
  )
  await act(() => result.current.player.practice.play())
  await expect.poll(() => result.current.player.practice.state.playing).toBe(true)
  expect(countedAfter(9)).toBe(9)
})

it('counts the time a melody by ear is looked for on the keys', async () => {
  const { wrapper, countedAfter } = keys()
  const { result, act } = await renderHook(() => useHeardFirst(melody, view, nothing, 80), {
    wrapper,
  })
  await act(() => result.current.player.practice.play())
  await act(() => result.current.player.practice.stop())
  expect(result.current.stage).toBe('answering')
  const heard = countedAfter(9)
  await expect.poll(() => countedAfter(9)).toBeGreaterThan(heard)
})

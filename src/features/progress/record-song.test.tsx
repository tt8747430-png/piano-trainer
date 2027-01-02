import type { ReactNode } from 'react'
import { afterEach, expect, it, vi } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import { createProgressStore, ProgressStoreProvider } from '@/entities/progress'
import { createMemoryStorage } from '@/shared/lib'
import { useSongPlayRecord } from './record-song'

afterEach(() => vi.restoreAllMocks())

async function playing() {
  let now = 1_000_000
  vi.spyOn(Date, 'now').mockImplementation(() => now)
  const store = createProgressStore({
    storage: createMemoryStorage(),
    otherTabs: new EventTarget(),
  })
  const { rerender } = await renderHook(
    (at?: { bar: number; playing: boolean }) =>
      useSongPlayRecord('song-1', at?.playing ?? true, at?.bar ?? 0, 7, false),
    {
      wrapper: ({ children }: { children: ReactNode }) => (
        <ProgressStoreProvider store={store}>{children}</ProgressStoreProvider>
      ),
    },
  )
  return {
    pass: (seconds: number) => {
      now += seconds * 1000
    },
    at: (bar: number, playing = true) => rerender({ bar, playing }),
    close: () => window.dispatchEvent(new Event('pagehide')),
    song: () => store.getState().songs['song-1'],
  }
}

it('does not count the hours the device slept as time with the song', async () => {
  const { pass, at, song } = await playing()
  pass(3 * 60 * 60)
  await at(1, false)
  expect(song()?.seconds).toBeLessThanOrEqual(15)
})

it('keeps the bar reached and the time played when the app is closed in mid-song', async () => {
  const { pass, at, close, song } = await playing()
  pass(5)
  await at(3)
  pass(4)
  close()
  expect(song()).toMatchObject({ at: 3, seconds: 9, times: 1, played: [0] })
})

it('counts one time through when the song plays on with the app out of sight', async () => {
  const { pass, at, close, song } = await playing()
  pass(5)
  close()
  pass(4)
  await at(2, false)
  expect(song()).toMatchObject({ at: 2, seconds: 9, times: 1 })
})

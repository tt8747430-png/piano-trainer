import type { ReactNode } from 'react'
import { afterEach, expect, it, vi } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import { createProgressStore, ProgressStoreProvider } from '@/entities/progress'
import { createMemoryStorage, localDay } from '@/shared/lib'
import { usePracticeClock } from './record-time'

afterEach(() => vi.restoreAllMocks())

async function playing() {
  const clock = vi.spyOn(Date, 'now').mockReturnValue(1_000_000)
  const store = createProgressStore({
    storage: createMemoryStorage(),
    otherTabs: new EventTarget(),
  })
  await renderHook(() => usePracticeClock(true), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <ProgressStoreProvider store={store}>{children}</ProgressStoreProvider>
    ),
  })
  return {
    closeAfter: (seconds: number) => {
      clock.mockReturnValue(1_000_000 + seconds * 1000)
      window.dispatchEvent(new Event('pagehide'))
    },
    marked: () => store.getState().days,
    counted: () =>
      Object.values(store.getState().seconds).reduce<number>((sum, each) => sum + (each ?? 0), 0),
  }
}

it('counts the time played up to the moment the app is closed, once', async () => {
  const { closeAfter, counted } = await playing()
  closeAfter(9)
  closeAfter(9)
  expect(counted()).toBe(9)
})

it('does not count the hours the device slept', async () => {
  const { closeAfter, counted } = await playing()
  closeAfter(3 * 60 * 60)
  expect(counted()).toBeLessThanOrEqual(15)
})

it('marks the day whose time it counts', async () => {
  const { closeAfter, marked } = await playing()
  expect(marked()).toEqual([])
  closeAfter(9)
  expect(marked()).toEqual([localDay(new Date(1_009_000))])
})

it('counts a passage tried again and again for all the time it was played', async () => {
  const clock = vi.spyOn(Date, 'now').mockReturnValue(1_000_000)
  const store = createProgressStore({
    storage: createMemoryStorage(),
    otherTabs: new EventTarget(),
  })
  const { rerender } = await renderHook((playing?: boolean) => usePracticeClock(playing === true), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <ProgressStoreProvider store={store}>{children}</ProgressStoreProvider>
    ),
  })
  for (let tries = 1; tries <= 10; tries++) {
    await rerender(true)
    clock.mockReturnValue(1_000_000 + tries * 1500)
    await rerender(false)
  }
  expect(Object.values(store.getState().seconds)).toEqual([15])
})

it('counts all the time played when one piece follows another', async () => {
  const clock = vi.spyOn(Date, 'now').mockReturnValue(1_000_000)
  const store = createProgressStore({
    storage: createMemoryStorage(),
    otherTabs: new EventTarget(),
  })
  for (let piece = 1; piece <= 10; piece++) {
    const { unmount } = await renderHook(() => usePracticeClock(true), {
      wrapper: ({ children }: { children: ReactNode }) => (
        <ProgressStoreProvider store={store}>{children}</ProgressStoreProvider>
      ),
    })
    clock.mockReturnValue(1_000_000 + piece * 1500)
    await unmount()
  }
  expect(Object.values(store.getState().seconds)).toEqual([15])
})

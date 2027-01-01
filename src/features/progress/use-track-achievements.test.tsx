import type { ReactNode } from 'react'
import { expect, it, vi } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import { createNotificationsStore, NotificationsStoreProvider } from '@/entities/notification'
import {
  createProgressStore,
  profileFigures,
  PROGRESS_STORAGE_KEY,
  PROGRESS_VERSION,
  ProgressStoreProvider,
  useProgress,
} from '@/entities/progress'
import { createMemoryStorage } from '@/shared/lib'
import { useTrackAchievements } from './use-track-achievements'

vi.mock('./use-profile-figures', () => ({
  useProfileFigures: () =>
    profileFigures(
      useProgress((state) => state),
      { recordings: 0, personalSongs: 0, playlists: 0 },
    ),
}))

async function tracking() {
  const storage = createMemoryStorage()
  const otherTabs = new EventTarget()
  const progress = createProgressStore({ storage, otherTabs })
  const notifications = createNotificationsStore({ storage, otherTabs })
  const { act } = await renderHook(() => useTrackAchievements(), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <ProgressStoreProvider store={progress}>
        <NotificationsStoreProvider store={notifications}>{children}</NotificationsStoreProvider>
      </ProgressStoreProvider>
    ),
  })
  const midiPlayed = { ...progress.getState(), firsts: { midi: '2026-12-01' } }
  return {
    act,
    notices: () => notifications.getState().notices.map(({ id }) => id),
    play: () => progress.setState(midiPlayed),
    arrive: () => {
      const newValue = JSON.stringify({ state: midiPlayed, version: PROGRESS_VERSION })
      storage.setItem(PROGRESS_STORAGE_KEY, newValue)
      otherTabs.dispatchEvent(new StorageEvent('storage', { key: PROGRESS_STORAGE_KEY, newValue }))
    },
    best: () => progress.setState({ bestTake: 91 }),
  }
}

it('tells of what is achieved here', async () => {
  const { act, play, notices } = await tracking()
  await act(play)
  expect(notices()).toEqual(['milestone:first-midi'])
})

it('tells nothing of what was achieved on another device, and goes on telling what is achieved here', async () => {
  const { act, arrive, best, notices } = await tracking()
  await act(arrive)
  expect(notices()).toEqual([])
  await act(best)
  expect(notices()).toEqual(['accuracy:91'])
})

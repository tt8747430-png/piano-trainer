import type { ReactNode } from 'react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import {
  createPracticeLibraryStore,
  PracticeLibraryStoreProvider,
} from '@/entities/practice-library'
import { createProgressStore, ProgressStoreProvider } from '@/entities/progress'
import { createWebAudioOutput } from '@/shared/api/audio'
import { keepContent } from '@/shared/api/content'
import SNAPSHOT_FIXTURE from '@/shared/api/content/testing/snapshot'
import { createWebArranger } from '@/shared/api/midi'
import { allLocalesReady } from '@/shared/i18n'
import { createMemoryStorage } from '@/shared/lib'
import { ServicesProvider } from '@/shared/lib/services'
import { useExerciseLibrary } from './use-exercise-library'

await allLocalesReady()

beforeEach(() => keepContent(SNAPSHOT_FIXTURE))
afterEach(() => {
  keepContent([])
  vi.useRealTimers()
})

it('takes “Done today” off an exercise when midnight passes with the list open', async () => {
  const id = 'drop-two'
  const shelf = 'jazz'
  vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 11, 30, 23, 50) })
  const saving = () => ({ storage: createMemoryStorage(), otherTabs: new EventTarget() })
  const progress = createProgressStore(saving())
  progress.setState({ exercised: { [id]: '2026-12-30' } })
  const library = createPracticeLibraryStore(saving())
  const { result } = await renderHook(() => useExerciseLibrary(shelf), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <ServicesProvider
        services={{ audio: createWebAudioOutput(), midi: null, arranger: createWebArranger() }}
      >
        <ProgressStoreProvider store={progress}>
          <PracticeLibraryStoreProvider store={library}>{children}</PracticeLibraryStoreProvider>
        </ProgressStoreProvider>
      </ServicesProvider>
    ),
  })
  const done = () => result.current.items.filter((item) => item.trailing).map((item) => item.id)
  expect(done()).toEqual([id])
  vi.setSystemTime(new Date(2026, 11, 31, 0, 1))
  document.dispatchEvent(new Event('visibilitychange'))
  await expect.poll(done).toEqual([])
})

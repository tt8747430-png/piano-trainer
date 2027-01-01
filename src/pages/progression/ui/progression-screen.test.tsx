import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterContextProvider,
} from '@tanstack/react-router'
import { expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { CollectionsProvider, composeCollections } from '@/entities/library'
import {
  catalogProgressionSource,
  composeProgressions,
  ProgressionsProvider,
} from '@/entities/progression-library'
import {
  createPracticeLibraryStore,
  PracticeLibraryStoreProvider,
} from '@/entities/practice-library'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { allLocalesReady } from '@/shared/i18n'
import { SignedOut } from '@/shared/lib/account/testing/signed-out'
import { ServicesProvider } from '@/shared/lib/services'
import { C_MAJOR, keyParam } from '@piano/music'
import { PageToolbarHost } from '@piano/ui'
import '@/styles/index.css'
import { ProgressionScreen } from './ProgressionScreen'

vi.mock('./ProgressionSongs', () => ({ ProgressionSongs: () => null }))

await allLocalesReady()

it('offers passing chords into the chords of the mode', async () => {
  const router = createRouter({ routeTree: createRootRoute(), history: createMemoryHistory() })
  await render(
    <RouterContextProvider router={router}>
      <SignedOut>
        <ServicesProvider
          services={{ audio: createWebAudioOutput(), midi: null, arranger: createWebArranger() }}
        >
          <SettingsStoreProvider store={createSettingsStore()}>
            <ProgressionsProvider repository={composeProgressions([catalogProgressionSource])}>
              <CollectionsProvider
                repositories={{
                  songs: composeCollections([]),
                  exercises: composeCollections([]),
                  accompaniment: composeCollections([]),
                  progressions: composeCollections([]),
                  voicings: composeCollections([]),
                }}
              >
                <PracticeLibraryStoreProvider store={createPracticeLibraryStore()}>
                  <PageToolbarHost>
                    <ProgressionScreen
                      shown={{ kind: 'line', title: 'IV I' }}
                      view={{
                        key: keyParam(C_MAJOR),
                        p: 'IV I',
                        size: 'sevenths',
                        mode: 'mixolydian',
                      }}
                      onChange={() => undefined}
                    />
                  </PageToolbarHost>
                </PracticeLibraryStoreProvider>
              </CollectionsProvider>
            </ProgressionsProvider>
          </SettingsStoreProvider>
        </ServicesProvider>
      </SignedOut>
    </RouterContextProvider>,
  )
  const between = page.getByRole('region', { name: 'Passing chords' })
  await expect.element(between.getByRole('button', { name: /^G7 into C7/ })).toBeVisible()
  expect(between.getByRole('button', { name: 'into Cmaj7' }).elements()).toEqual([])
})

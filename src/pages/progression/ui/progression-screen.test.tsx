import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterContextProvider,
} from '@tanstack/react-router'
import type { ComponentProps } from 'react'
import { expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { CollectionsProvider, composeCollections } from '@/entities/library'
import {
  catalogProgressionSource,
  composeProgressions,
  ProgressionsProvider,
  type Progression,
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

type Shown = Pick<ComponentProps<typeof ProgressionScreen>, 'shown' | 'view'>

async function opened({ shown, view }: Shown) {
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
                    <ProgressionScreen shown={shown} view={view} onChange={() => undefined} />
                  </PageToolbarHost>
                </PracticeLibraryStoreProvider>
              </CollectionsProvider>
            </ProgressionsProvider>
          </SettingsStoreProvider>
        </ServicesProvider>
      </SignedOut>
    </RouterContextProvider>,
  )
}

it('offers passing chords into the chords of the mode', async () => {
  await opened({
    shown: { kind: 'line', title: 'IV I' },
    view: { key: keyParam(C_MAJOR), p: 'IV I', size: 'sevenths', mode: 'mixolydian' },
  })
  const between = page.getByRole('region', { name: 'Passing chords' })
  await expect.element(between.getByRole('button', { name: /^G7 into C7/ })).toBeVisible()
  expect(between.getByRole('button', { name: 'into Cmaj7' }).elements()).toEqual([])
})

it.each([
  ['a progression written in one mode', false, 0],
  ['a progression written in both', true, 1],
])('offers the other mode of the key only for %s', async (_, both, choices) => {
  const name = { en: 'Turn', ru: 'Ход' }
  const progression: Progression = {
    id: 'turn',
    style: 'pop',
    name,
    major: 'I V I',
    ...(both ? { minor: 'i V i' } : {}),
  }
  await opened({
    shown: { kind: 'progression', progression },
    view: { key: keyParam(C_MAJOR), p: 'I V I', size: 'triads' },
  })
  await page
    .getByRole('button', { name: /C major/ })
    .first()
    .click()
  await expect.element(page.getByRole('dialog')).toBeVisible()
  expect(page.getByRole('dialog').getByRole('radio', { name: 'Minor' }).elements()).toHaveLength(
    choices,
  )
})

import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createProgressStore, ProgressStoreProvider } from '@/entities/progress'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { createVoicingsStore, VoicingsStoreProvider } from '@/entities/voicing-library'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { allLocalesReady } from '@/shared/i18n'
import { createMemoryStorage, qualityParams } from '@/shared/lib'
import { ServicesProvider } from '@/shared/lib/services'
import { note, noteParam, type Letter } from '@piano/music'
import { PageToolbarHost, Toaster } from '@piano/ui'
import '@/styles/index.css'
import { addedChord, chordSteps, MOST_CHORDS, stepOf, type ChordView } from '../model/chord-view'
import { ChordsPage } from './ChordsPage'

await allLocalesReady()

const major = (letter: Letter): ChordView => ({
  root: noteParam(note(letter)),
  ...qualityParams('maj'),
  voicing: 'close',
  inversion: 0,
  hands: 'rh',
})
const LINE = addedChord(major('C'), stepOf(major('F')))

async function opened(line = LINE) {
  const root = createRootRoute()
  const shell = createRoute({ getParentRoute: () => root, id: 'shell' })
  const chords = createRoute({
    getParentRoute: () => shell,
    path: '/practice/chords',
    validateSearch: (raw: Partial<ChordView>): ChordView => ({ ...line, ...raw }),
    component: ChordsPage,
  })
  const songs = createRoute({ getParentRoute: () => shell, path: '/songs' })
  const router = createRouter({
    routeTree: root.addChildren([shell.addChildren([chords, songs])]),
    history: createMemoryHistory({ initialEntries: ['/practice/chords'] }),
  })
  await render(
    <ServicesProvider
      services={{ audio: createWebAudioOutput(), midi: null, arranger: createWebArranger() }}
    >
      <ProgressStoreProvider store={createProgressStore()}>
        <SettingsStoreProvider store={createSettingsStore()}>
          <VoicingsStoreProvider
            store={createVoicingsStore({
              storage: createMemoryStorage(),
              otherTabs: new EventTarget(),
            })}
          >
            <PageToolbarHost>
              <RouterProvider router={router} />
            </PageToolbarHost>
            <Toaster />
          </VoicingsStoreProvider>
        </SettingsStoreProvider>
      </ProgressStoreProvider>
    </ServicesProvider>,
  )
  return router
}

it('brings a removed chord back on Chords after the page was left', async () => {
  const router = await opened()
  await page.getByRole('button', { name: 'Change F', exact: true }).click()
  await page.getByRole('button', { name: 'Remove F' }).click()
  router.history.push('/songs')
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect.poll(() => router.state.location.pathname).toBe('/practice/chords')
  await expect.element(page.getByRole('button', { name: 'Change F', exact: true })).toBeVisible()
  router.history.back()
  await expect.poll(() => router.state.location.pathname).toBe('/songs')
})

it('closes the next chord’s sheet once the line is full', async () => {
  const almost = Array.from({ length: MOST_CHORDS - 2 }).reduce<ChordView>(
    (line) => addedChord(line, stepOf(major('F'))),
    major('C'),
  )
  const router = await opened(almost)
  await page.getByRole('button', { name: 'Add a chord' }).click()
  await page.getByRole('button', { name: /^Add Dm/ }).click()
  await expect.element(page.getByRole('dialog')).not.toBeInTheDocument()
  expect(chordSteps({ ...almost, ...router.state.location.search })).toHaveLength(MOST_CHORDS)
})

it('stops what sounds after another way to play is chosen', async () => {
  await opened()
  await page.getByRole('button', { name: 'Play all' }).click()
  await page.getByRole('button', { name: 'Play as' }).click()
  await page.getByRole('menuitemradio', { name: 'Arpeggio' }).click()
  await expect.element(page.getByRole('menu')).not.toBeInTheDocument()
  await page.getByRole('button', { name: 'Stop', exact: true }).click({ timeout: 2000 })
  await expect.element(page.getByRole('button', { name: 'Play all', exact: true })).toBeVisible()
})

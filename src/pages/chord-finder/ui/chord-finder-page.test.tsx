import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { setChordFinder } from '@/features/preferences'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { pretendKeyboard } from '@/shared/api/midi/testing/port'
import { allLocalesReady } from '@/shared/i18n'
import { ServicesProvider } from '@/shared/lib/services'
import { C_MAJOR, keyParam, midi } from '@piano/music'
import { PageToolbarHost, Toaster } from '@piano/ui'
import '@/styles/index.css'
import type { ChordFinderView } from '../model/chord-finder-view'
import { ChordFinderPage } from './ChordFinderPage'

await allLocalesReady()

const C = [60, 64, 67]
const D_MINOR = [62, 65, 69]
const E_MINOR = [64, 67, 71]

async function opened(keys: string) {
  const keyboard = pretendKeyboard()
  const settings = createSettingsStore()
  setChordFinder(settings, { remember: true })
  const root = createRootRoute({
    component: () => (
      <PageToolbarHost>
        <Outlet />
        <Toaster />
      </PageToolbarHost>
    ),
  })
  const shell = createRoute({ getParentRoute: () => root, id: 'shell' })
  const finder = createRoute({
    getParentRoute: () => shell,
    path: '/practice/chord-finder',
    validateSearch: (search): ChordFinderView => ({
      key: keyParam(C_MAJOR),
      keys: typeof search.keys === 'string' ? search.keys : keys,
    }),
    component: ChordFinderPage,
  })
  const elsewhere = createRoute({
    getParentRoute: () => shell,
    path: '/elsewhere',
    component: () => <h1>Elsewhere</h1>,
  })
  const router = createRouter({
    routeTree: root.addChildren([shell.addChildren([finder, elsewhere])]),
    history: createMemoryHistory({ initialEntries: ['/practice/chord-finder'] }),
  })
  await render(
    <ServicesProvider
      services={{
        audio: createWebAudioOutput(),
        midi: keyboard.port,
        arranger: createWebArranger(),
      }}
    >
      <SettingsStoreProvider store={settings}>
        <RouterProvider router={router} />
      </SettingsStoreProvider>
    </ServicesProvider>,
  )
  const kept = () => settings.getState().chordFinder.chords
  await expect.element(page.getByRole('heading', { name: 'Chord finder' }).first()).toBeVisible()
  const play = async (chord: readonly number[]) => {
    for (const key of chord) keyboard.press(midi(key))
    await expect.poll(() => kept().at(-1)).toEqual(chord)
    for (const key of chord) keyboard.lift(midi(key))
    await new Promise((done) => setTimeout(done, 100))
  }
  const forget = async () => {
    await page.getByRole('button', { name: 'Chord finder settings' }).click()
    await page.getByRole('button', { name: 'Clear the chords played' }).click()
    await expect.poll(kept).toEqual([])
  }
  return { kept, play, forget, router }
}

it('leaves the chord on the screen for the chords played after it', async () => {
  const { kept, play } = await opened('60-64-67')
  await play(D_MINOR)
  await play(E_MINOR)
  expect(kept()).toEqual([C, D_MINOR, E_MINOR])
})

it('puts cleared chords back before the ones played since', async () => {
  const { kept, play, forget } = await opened('')
  await play(C)
  await forget()
  await play(D_MINOR)
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect.poll(kept).toEqual([C, D_MINOR])
})

it('takes the Undo of clearing away with the page', async () => {
  const { play, forget, router } = await opened('')
  await play(C)
  await forget()
  router.history.push('/elsewhere')
  await expect.element(page.getByRole('heading', { name: 'Elsewhere' })).toBeVisible()
  await expect.element(page.getByRole('button', { name: 'Undo' })).not.toBeInTheDocument()
})

it('shows a bass that is not one of the chord’s own notes among the notes', async () => {
  await opened('53-60-64-67')
  const notes = page.getByRole('list', { name: 'The chord’s notes' }).getByRole('listitem')
  await expect.element(notes.first()).toBeVisible()
  expect(notes.elements().map((note) => note.textContent)).toEqual([
    'Fbass',
    'Croot',
    'E3rd',
    'G5th',
  ])
})

import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createLibraryStore, LibraryStoreProvider } from '@/entities/library'
import {
  catalogSongSource,
  composeSongs,
  createPiecesStore,
  personalSongSource,
  PiecesStoreProvider,
  SongsProvider,
} from '@/entities/piece'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger, createWebMidi, type MidiPort } from '@/shared/api/midi'
import { allLocalesReady } from '@/shared/i18n'
import { ServicesProvider } from '@/shared/lib/services'
import '@/styles/index.css'
import { RecordSheet } from './RecordSheet'

await allLocalesReady()

const CONNECTED = { state: 'connected', devices: ['P-45'] } as const
const P45 = [{ name: 'P-45', manufacturer: 'Yamaha', input: true, output: true }]

const plugged: MidiPort = {
  ...createWebMidi(),
  current: () => CONNECTED,
  devices: () => P45,
}

const opened = async (midi: MidiPort) => {
  const pieces = createPiecesStore()
  const songs = composeSongs([catalogSongSource, personalSongSource(pieces)])
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => <RecordSheet open onOpenChange={() => undefined} playlist={null} />,
    }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  await render(
    <ServicesProvider
      services={{ audio: createWebAudioOutput(), midi, arranger: createWebArranger() }}
    >
      <SettingsStoreProvider store={createSettingsStore()}>
        <PiecesStoreProvider store={pieces}>
          <SongsProvider repository={songs}>
            <LibraryStoreProvider store={createLibraryStore()}>
              <RouterProvider router={router} />
            </LibraryStoreProvider>
          </SongsProvider>
        </PiecesStoreProvider>
      </SettingsStoreProvider>
    </ServicesProvider>,
  )
  return page.getByRole('button', { name: 'Start recording' })
}

describe('a new recording', () => {
  it('waits for a MIDI keyboard before it makes a song', async () => {
    const start = await opened(createWebMidi())
    await expect.element(start).toBeDisabled()
    await expect
      .element(page.getByRole('switch', { name: 'Listen to a MIDI keyboard' }))
      .toBeVisible()
  })

  it('starts once a keyboard is connected', async () => {
    const start = await opened(plugged)
    await expect.element(start).toBeEnabled()
    await expect.element(page.getByText('P-45')).toBeVisible()
  })

  it('names every keyboard it listens to, not the first one found', async () => {
    const both = { state: 'connected', devices: ['P-45', 'Casio'] } as const
    await opened({ ...plugged, current: () => both })
    await expect.element(page.getByText('2 devices')).toBeVisible()
  })
})

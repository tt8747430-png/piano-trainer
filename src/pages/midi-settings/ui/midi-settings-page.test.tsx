import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger, createWebMidi, type MidiPort } from '@/shared/api/midi'
import { allLocalesReady } from '@/shared/i18n'
import { ServicesProvider } from '@/shared/lib/services'
import '@/styles/index.css'
import { MidiSettingsPage } from './MidiSettingsPage'

await allLocalesReady()

const OFF = { state: 'off' } as const
const NO_DEVICES: ReturnType<MidiPort['devices']> = []

it('turns the MIDI keyboard on from its own page', async () => {
  const connect = vi.fn(() => Promise.resolve(OFF))
  const midi: MidiPort = {
    ...createWebMidi(),
    current: () => OFF,
    devices: () => NO_DEVICES,
    connect,
  }
  const router = createRouter({
    routeTree: createRootRoute({ component: MidiSettingsPage }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  await render(
    <ServicesProvider
      services={{ audio: createWebAudioOutput(), midi, arranger: createWebArranger() }}
    >
      <SettingsStoreProvider store={createSettingsStore()}>
        <RouterProvider router={router} />
      </SettingsStoreProvider>
    </ServicesProvider>,
  )
  await page.getByRole('button', { name: 'None, Keyboard' }).click({ timeout: 3000 })
  await page.getByText('Any MIDI keyboard').click()
  expect(connect).toHaveBeenCalledOnce()
})

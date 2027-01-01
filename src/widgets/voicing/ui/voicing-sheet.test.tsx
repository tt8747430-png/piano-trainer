import '@/styles/index.css'
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterContextProvider,
} from '@tanstack/react-router'
import { midi } from '@piano/music'
import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { createVoicingsStore, VoicingsStoreProvider } from '@/entities/voicing-library'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger, type MidiPort } from '@/shared/api/midi'
import { pretendKeyboard } from '@/shared/api/midi/testing/port'
import { ServicesProvider } from '@/shared/lib/services'
import { createMemoryStorage } from '@/shared/lib'
import { VoicingSheet } from './VoicingSheet'

async function openNew(port: MidiPort | null) {
  const services = { audio: createWebAudioOutput(), midi: port, arranger: createWebArranger() }
  const store = createVoicingsStore({
    storage: createMemoryStorage(),
    otherTabs: new EventTarget(),
  })
  const router = createRouter({ routeTree: createRootRoute(), history: createMemoryHistory() })
  const screen = await render(
    <RouterContextProvider router={router}>
      <ServicesProvider services={services}>
        <SettingsStoreProvider store={createSettingsStore()}>
          <VoicingsStoreProvider store={store}>
            <VoicingSheet open editing={undefined} onClose={() => undefined} />
          </VoicingsStoreProvider>
        </SettingsStoreProvider>
      </ServicesProvider>
    </RouterContextProvider>,
  )
  return { screen, store }
}

it('offers Save once the shape has two keys, not for a name alone', async () => {
  const { screen } = await openNew(null)
  const save = screen.getByRole('button', { name: 'Create', exact: true })
  await screen.getByRole('textbox', { name: 'Name' }).fill('My voicing')
  await expect.element(save).toBeDisabled()
  await screen.getByRole('button', { name: 'C4', exact: true }).click()
  await expect.element(save).toBeDisabled()
  await screen.getByRole('button', { name: 'E4', exact: true }).click()
  await expect.element(save).toBeEnabled()
})

it('keeps voicings played one after another, and takes the last change back from the piano', async () => {
  const keyboard = pretendKeyboard()
  const strike = (...keys: number[]) => {
    for (const key of keys) keyboard.press(midi(key))
    for (const key of keys) keyboard.lift(midi(key))
  }
  const { screen, store } = await openNew(keyboard.port)
  const notes = screen.getByRole('list', { name: 'Its notes' })
  const another = screen.getByRole('button', { name: 'Add another' })
  strike(60, 64, 67)
  await expect.element(notes.getByText('G', { exact: true })).toBeVisible()
  strike(62, 65, 69, 72)
  await expect.element(notes.getByText('A', { exact: true })).toBeVisible()
  strike(60, 61, 62, 63)
  await expect.element(notes.getByText('A', { exact: true })).not.toBeInTheDocument()
  await another.click()
  await expect.element(notes).not.toBeInTheDocument()
  strike(57, 60, 64, 67)
  await expect.element(notes.getByText('A', { exact: true })).toBeVisible()
  await another.click()
  await expect.element(notes).not.toBeInTheDocument()
  expect(store.getState().voicings.map(({ keys }) => keys.length)).toEqual([3, 4])
})

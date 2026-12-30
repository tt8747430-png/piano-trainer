import '@/styles/index.css'
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterContextProvider,
} from '@tanstack/react-router'
import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { createVoicingsStore, VoicingsStoreProvider } from '@/entities/voicing-library'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { ServicesProvider } from '@/shared/lib/services'
import { createMemoryStorage } from '@/shared/lib'
import { VoicingSheet } from './VoicingSheet'

it('offers Save once the shape has two keys, not for a name alone', async () => {
  const services = { audio: createWebAudioOutput(), midi: null, arranger: createWebArranger() }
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
  const save = screen.getByRole('button', { name: 'Create' })
  await screen.getByRole('textbox', { name: 'Name' }).fill('My voicing')
  await expect.element(save).toBeDisabled()
  await screen.getByRole('button', { name: 'C4', exact: true }).click()
  await expect.element(save).toBeDisabled()
  await screen.getByRole('button', { name: 'E4', exact: true }).click()
  await expect.element(save).toBeEnabled()
})

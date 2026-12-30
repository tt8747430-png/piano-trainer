import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger, type MidiDevice } from '@/shared/api/midi'
import { pretendKeyboard } from '@/shared/api/midi/testing/port'
import { allLocalesReady } from '@/shared/i18n'
import { ServicesProvider } from '@/shared/lib/services'
import { RecordingBar } from './RecordingBar'
import '@/styles/index.css'

const ROLAND: MidiDevice = {
  name: 'Roland FP-30X',
  manufacturer: 'Roland',
  input: true,
  output: false,
}

it.each<[string, readonly MidiDevice[], string]>([
  ['the keyboard it hears', [ROLAND], 'MIDI keyboard: Roland FP-30X'],
  ['that none is connected', [], 'No keyboard connected'],
])('names %s', async (_, devices, words) => {
  await allLocalesReady()
  await page.viewport(1280, 800)
  const midi = { ...pretendKeyboard().port, devices: () => devices }
  await render(
    <SettingsStoreProvider store={createSettingsStore()}>
      <ServicesProvider
        services={{ audio: createWebAudioOutput(), midi, arranger: createWebArranger() }}
      >
        <RecordingBar
          progress={{ subscribe: () => () => undefined, current: () => null }}
          barNumber={(bar) => bar}
          onStop={() => undefined}
        />
      </ServicesProvider>
    </SettingsStoreProvider>,
  )
  await expect.element(page.getByText(words)).toBeVisible()
})

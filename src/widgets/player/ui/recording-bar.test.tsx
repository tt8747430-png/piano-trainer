import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger, type MidiStatus } from '@/shared/api/midi'
import { pretendKeyboard } from '@/shared/api/midi/testing/port'
import { allLocalesReady } from '@/shared/i18n'
import { ServicesProvider } from '@/shared/lib/services'
import { RecordingBar } from './RecordingBar'
import '@/styles/index.css'

it.each<[string, MidiStatus, string]>([
  [
    'the keyboard it hears',
    { state: 'connected', devices: ['Roland FP-30X'] },
    'MIDI keyboard: Roland FP-30X',
  ],
  [
    'how many it hears',
    { state: 'connected', devices: ['Roland FP-30X', 'P-45'] },
    'MIDI keyboard: 2 devices',
  ],
  ['that none is connected', { state: 'no-device' }, 'MIDI keyboard: No device'],
])('names %s', async (_, status, words) => {
  await allLocalesReady()
  await page.viewport(1280, 800)
  const midi = { ...pretendKeyboard().port, current: () => status }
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

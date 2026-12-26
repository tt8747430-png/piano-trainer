import { afterEach, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger, createWebMidi, type MidiPort } from '@/shared/api/midi'
import { allLocalesReady, i18n } from '@/shared/i18n'
import { ServicesProvider } from '@/shared/lib/services'
import '@/styles/index.css'
import { MidiButton } from './MidiButton'

await allLocalesReady()

afterEach(() => i18n.changeLanguage('en'))

it('keeps the Russian connect button inside its panel', async () => {
  await i18n.changeLanguage('ru')
  const midi: MidiPort = { ...createWebMidi(), current: () => null }
  await render(
    <ServicesProvider
      services={{ audio: createWebAudioOutput(), midi, arranger: createWebArranger() }}
    >
      <SettingsStoreProvider store={createSettingsStore()}>
        <MidiButton />
      </SettingsStoreProvider>
    </ServicesProvider>,
  )
  await page.getByRole('button', { name: 'MIDI-клавиатура' }).click()
  const connect = page.getByRole('button', { name: 'Подключить MIDI-клавиатуру' })
  await expect.element(connect).toBeVisible()
  const panel = page.getByRole('dialog').element()
  expect(panel.scrollWidth).toBeLessThanOrEqual(panel.clientWidth)
})

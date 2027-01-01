import { expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { Toaster } from '@piano/ui'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger, type MidiPort, type MidiStatus } from '@/shared/api/midi'
import { pretendKeyboard } from '@/shared/api/midi/testing/port'
import { allLocalesReady } from '@/shared/i18n'
import { ServicesProvider } from '@/shared/lib/services'
import { useMidiSync } from './use-midi-sync'

const ROLAND = 'Roland FP-30X'

function Sync() {
  useMidiSync()
  return <Toaster />
}

async function appWithKeyboard() {
  await allLocalesReady()
  const listeners = new Set<(status: MidiStatus) => void>()
  const tell = (status: MidiStatus) => listeners.forEach((listener) => listener(status))
  const keyboard = pretendKeyboard()
  const audio = createWebAudioOutput()
  const midi: MidiPort = {
    ...keyboard.port,
    onStatus: (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
  }
  await render(
    <SettingsStoreProvider store={createSettingsStore()}>
      <ServicesProvider services={{ audio, midi, arranger: createWebArranger() }}>
        <Sync />
      </ServicesProvider>
    </SettingsStoreProvider>,
  )
  tell({ state: 'connected', devices: [ROLAND] })
  return { tell, keyboard, audio }
}

it('keeps the dampers up until the last keyboard’s pedal is let go', async () => {
  const { keyboard, audio } = await appWithKeyboard()
  const pedal = vi.spyOn(audio, 'pedal')
  keyboard.pedal('sustain', true, 'Upper')
  keyboard.pedal('sustain', true, 'Lower')
  keyboard.pedal('sustain', false, 'Lower')
  expect(pedal).toHaveBeenLastCalledWith('sustain', true)
  keyboard.pedal('sustain', false, 'Upper')
  expect(pedal).toHaveBeenLastCalledWith('sustain', false)
})

it('says when a keyboard goes by itself and when it is back', async () => {
  const { tell } = await appWithKeyboard()
  tell({ state: 'no-device' })
  await expect.element(page.getByText(`${ROLAND} was disconnected`)).toBeVisible()
  tell({ state: 'connected', devices: [ROLAND] })
  await expect.element(page.getByText(`${ROLAND} is connected again`)).toBeVisible()
})

it('says nothing when the learner switches the keyboard off', async () => {
  const { tell } = await appWithKeyboard()
  tell({ state: 'off' })
  tell({ state: 'connected', devices: [ROLAND] })
  await new Promise((done) => setTimeout(done, 300))
  expect(page.getByText(ROLAND).elements()).toHaveLength(0)
})

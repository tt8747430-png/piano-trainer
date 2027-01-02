import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createSettingsStore, selectMidi, SettingsStoreProvider } from '@/entities/settings'
import { setLatency, setMidi } from '@/features/playback'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger, createWebMidi, type MidiPort } from '@/shared/api/midi'
import { allLocalesReady } from '@/shared/i18n'
import { COMPUTER_KEYBOARD } from '@/shared/lib'
import { ServicesProvider } from '@/shared/lib/services'
import '@/styles/index.css'
import { MidiSettingsPage } from './MidiSettingsPage'

await allLocalesReady()

const OFF = { state: 'off' } as const
const NO_DEVICES: ReturnType<MidiPort['devices']> = []

type ControlListener = Parameters<MidiPort['onControl']>[0]

async function openPage(change: Partial<MidiPort> = {}) {
  const midi: MidiPort = {
    ...createWebMidi(),
    current: () => OFF,
    devices: () => NO_DEVICES,
    ...change,
  }
  const store = createSettingsStore()
  const router = createRouter({
    routeTree: createRootRoute({ component: MidiSettingsPage }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  await render(
    <ServicesProvider
      services={{ audio: createWebAudioOutput(), midi, arranger: createWebArranger() }}
    >
      <SettingsStoreProvider store={store}>
        <RouterProvider router={router} />
      </SettingsStoreProvider>
    </ServicesProvider>,
  )
  return store
}

it('turns the MIDI keyboard on from its own page', async () => {
  const connect = vi.fn(() => Promise.resolve(OFF))
  await openPage({ connect })
  await page.getByRole('switch', { name: 'Listen to a MIDI keyboard' }).click({ timeout: 3000 })
  expect(connect).toHaveBeenCalledOnce()
})

async function openWithPedals() {
  const listeners = new Set<ControlListener>()
  const store = await openPage({
    onControl: (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
  })
  return {
    press: (controller: number) => {
      for (const listener of listeners) listener({ controller, value: 127, time: 0 })
    },
    commands: () => selectMidi(store.getState()).commands,
  }
}

it('gives a pedal to one action only, the last one it was set for', async () => {
  const { press, commands } = await openWithPedals()
  await page.getByRole('button', { name: 'Set a pedal or pad: Play or stop' }).click()
  press(64)
  await page.getByRole('button', { name: 'Set a pedal or pad: Next bar' }).click()
  press(64)
  await expect
    .element(page.getByRole('button', { name: 'Next bar: Sustain pedal. Change' }))
    .toBeVisible()
  expect(commands()).toMatchObject({ play: null, next: 64 })
})

it('stops waiting for a pedal with Escape', async () => {
  const { press, commands } = await openWithPedals()
  await page.getByRole('button', { name: 'Set a pedal or pad: Undo' }).click()
  await userEvent.keyboard('{Escape}')
  await expect.element(page.getByRole('button', { name: 'Set a pedal or pad: Undo' })).toBeVisible()
  press(64)
  expect(commands().undo).toBeNull()
})

it('sets a pedal by pressing it, keeps it when cancelled, and clears it only on Clear', async () => {
  const { press, commands } = await openWithPedals()
  const play = () => commands().play

  await page.getByRole('button', { name: 'Set a pedal or pad: Play or stop' }).click()
  await expect.element(page.getByText('Press a pedal or pad…').first()).toBeVisible()
  press(64)
  const pedal = page.getByRole('button', { name: 'Play or stop: Sustain pedal. Change' })
  await expect.element(pedal).toBeVisible()
  expect(play()).toBe(64)

  await pedal.click()
  await page.getByRole('button', { name: 'Cancel: Play or stop' }).click()
  await expect.element(pedal).toBeVisible()
  expect(play()).toBe(64)

  await page.getByRole('button', { name: 'Clear Sustain pedal: Play or stop' }).click()
  await expect
    .element(page.getByRole('button', { name: 'Set a pedal or pad: Play or stop' }))
    .toHaveFocus()
  expect(play()).toBeNull()
})

it('turns the MIDI keyboard on before it waits for a pedal', async () => {
  const connect = vi.fn(() => Promise.resolve(OFF))
  await openPage({ connect })
  await page.getByRole('button', { name: 'Set a pedal or pad: Play or stop' }).click()
  await expect.element(page.getByText('Press a pedal or pad…').first()).toBeVisible()
  expect(connect).toHaveBeenCalledOnce()
})

it('removes a saved keyboard delay', async () => {
  const store = await openPage()
  setLatency(store, COMPUTER_KEYBOARD, -93)
  await page.getByRole('button', { name: /^Keyboard delay/ }).click()
  await page.getByRole('button', { name: 'Remove the −93 ms delay' }).click()
  await expect.element(page.getByRole('button', { name: 'Keyboard delay Not set' })).toBeVisible()
  expect(selectMidi(store.getState()).latency).toEqual({})
})

it('lets another keyboard be heard when the chosen one is away', async () => {
  const devices = [{ name: 'Casio', manufacturer: '', input: true, output: false }]
  const away = { state: 'away', device: 'P-45', devices: ['Casio'] } as const
  const store = await openPage({ current: () => away, devices: () => devices })
  setMidi(store, { device: 'P-45' })
  await expect.element(page.getByRole('radio', { name: 'Any MIDI keyboard' })).not.toBeChecked()
  await expect.element(page.getByText('P-45')).toBeVisible()
  await expect.element(page.getByText('Connected', { exact: true })).not.toBeInTheDocument()
  await page.getByRole('radio', { name: 'Casio' }).click()
  expect(selectMidi(store.getState()).device).toBe('Casio')
})

import { expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { midi } from '@piano/music'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { pretendKeyboard } from '@/shared/api/midi/testing/port'
import { allLocalesReady } from '@/shared/i18n'
import { ServicesProvider } from '@/shared/lib/services'
import { AgainFromKeys } from './AgainFromKeys'

await allLocalesReady()

const CONNECTED = { state: 'connected', devices: ['P-45'] } as const

it('plays again after a handful of keys, not after a chord or the keys still held from the run', async () => {
  const keyboard = pretendKeyboard()
  const onAgain = vi.fn()
  const press = (...keys: number[]) => keys.forEach((key) => keyboard.press(midi(key)))
  const lift = (...keys: number[]) => keys.forEach((key) => keyboard.lift(midi(key)))
  press(60, 61, 62)
  await render(
    <ServicesProvider
      services={{
        audio: createWebAudioOutput(),
        midi: {
          ...keyboard.port,
          current: () => CONNECTED,
        },
        arranger: createWebArranger(),
      }}
    >
      <AgainFromKeys onAgain={onAgain} />
    </ServicesProvider>,
  )
  await expect.element(page.getByText(/handful of neighbouring keys/)).toBeVisible()
  press(63)
  lift(60, 61, 62, 63)
  press(60, 64, 67)
  lift(60, 64, 67)
  expect(onAgain).not.toHaveBeenCalled()
  press(60, 61, 62, 63)
  lift(60, 61, 62, 63)
  expect(onAgain).toHaveBeenCalledOnce()
})

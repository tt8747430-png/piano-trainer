import { afterEach, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import type { OpenMicrophone } from '@/shared/api/audio'
import { allLocalesReady } from '@/shared/i18n'
import { TunerReadout } from './TunerReadout'

const RATE = 48000

afterEach(() => vi.restoreAllMocks())

it('names the note it hears, and lets go of the microphone in the background', async () => {
  await allLocalesReady()
  let open = 0
  const microphone: OpenMicrophone = () => {
    open += 1
    return Promise.resolve({
      ok: true,
      microphone: {
        sampleRate: RATE,
        read: (into) =>
          into.forEach((_, at) => (into[at] = Math.sin((at * 440 * 2 * Math.PI) / RATE))),
        close: () => void (open -= 1),
      },
    })
  }
  const screen = await render(
    <SettingsStoreProvider store={createSettingsStore()}>
      <TunerReadout microphone={microphone} />
    </SettingsStoreProvider>,
  )
  await expect.element(screen.getByRole('status')).toHaveTextContent('A4')
  expect(open).toBe(1)
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden')
  document.dispatchEvent(new Event('visibilitychange'))
  await expect.poll(() => open).toBe(0)
})

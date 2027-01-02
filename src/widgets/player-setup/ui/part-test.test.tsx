import { expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { setSound, setStaffPan, setStaffVolume } from '@/features/preferences'
import { createWebAudioOutput, type AudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { allLocalesReady } from '@/shared/i18n'
import { ServicesProvider } from '@/shared/lib/services'
import '@/styles/index.css'
import { PartTest } from './PartTest'

await allLocalesReady()

it('plays a part as loud and as far to the side as the piece does, once its sounds are there', async () => {
  const loads: (() => void)[] = []
  const play = vi.fn<AudioOutput['play']>(() => ({ from: 0, until: 0 }))
  const audio: AudioOutput = {
    ...createWebAudioOutput(),
    unlock: async () => undefined,
    need: () => new Promise<void>((resolve) => loads.push(resolve)),
    play,
  }
  const settings = createSettingsStore()
  setSound(settings, { master: 50 })
  setStaffVolume(settings, 'bass', 50)
  setStaffPan(settings, 'bass', -40)
  await render(
    <ServicesProvider services={{ audio, midi: null, arranger: createWebArranger() }}>
      <SettingsStoreProvider store={settings}>
        <PartTest id="bass" part="Left hand" />
      </SettingsStoreProvider>
    </ServicesProvider>,
  )
  await page.getByRole('button').click()
  await expect.poll(() => loads.length).toBe(1)
  expect(play).not.toHaveBeenCalled()
  for (const ready of loads) ready()
  await expect.poll(() => play.mock.calls.length).toBe(1)
  const [sounds, , gain, pan] = play.mock.calls[0] ?? []
  const first = sounds?.[0]
  if (!first) throw new Error('Nothing was played')
  expect(gain?.(first)).toBe(0.0625)
  expect(pan?.(first)).toBe(-0.4)
})

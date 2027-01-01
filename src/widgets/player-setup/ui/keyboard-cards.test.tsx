import { expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { createWebAudioOutput, type AudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { allLocalesReady } from '@/shared/i18n'
import { ServicesProvider } from '@/shared/lib/services'
import '@/styles/index.css'
import { KeyboardCards } from './KeyboardCards'

await allLocalesReady()

async function choosing() {
  const loads: (() => void)[] = []
  const play = vi.fn<AudioOutput['play']>(() => ({ from: 0, until: 0 }))
  const audio: AudioOutput = {
    ...createWebAudioOutput(),
    unlock: async () => undefined,
    keyboard: () => undefined,
    need: () => new Promise<void>((resolve) => loads.push(resolve)),
    play,
  }
  const { unmount } = await render(
    <ServicesProvider services={{ audio, midi: null, arranger: createWebArranger() }}>
      <SettingsStoreProvider store={createSettingsStore()}>
        <KeyboardCards />
      </SettingsStoreProvider>
    </ServicesProvider>,
  )
  const choose = async (name: string) => {
    const asked = loads.length
    await page.getByRole('radio', { name, exact: true }).click()
    await expect.poll(() => loads.length).toBe(asked + 1)
  }
  const load = async () => {
    for (const ready of loads) ready()
    await new Promise((resolve) => setTimeout(resolve))
  }
  return { choose, load, play, unmount }
}

it('plays the sample of the last keyboard chosen only', async () => {
  const { choose, load, play } = await choosing()
  await choose('Organ')
  await choose('Electric piano')
  await load()
  expect(play).toHaveBeenCalledOnce()
})

it('plays no sample once the settings are left', async () => {
  const { choose, load, play, unmount } = await choosing()
  await choose('Organ')
  await unmount()
  await load()
  expect(play).not.toHaveBeenCalled()
})

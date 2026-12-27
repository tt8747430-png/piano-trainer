import { afterEach, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { C_MAJOR, keyParam } from '@/shared/lib/music'
import { ServicesProvider } from '@/shared/lib/services'
import '@/styles/index.css'
import { NotesExample } from './NotesExample'

const { innerWidth, innerHeight } = window
afterEach(() => page.viewport(innerWidth, innerHeight))

it('lets every bar be played when each fills a line of its own', async () => {
  await page.viewport(402, 874)
  const bar = 'C4/8 D4/8 E4/8 F4/8 G4/8 F4/8 E4/8 D4/8'
  await render(
    <ServicesProvider
      services={{ audio: createWebAudioOutput(), midi: null, arranger: createWebArranger() }}
    >
      <SettingsStoreProvider store={createSettingsStore()}>
        <div style={{ width: 370 }}>
          <NotesExample
            notes={`${bar} ${bar}`}
            clef="treble"
            meter="4/4"
            keyParam={keyParam(C_MAJOR)}
            onShow={() => undefined}
          />
        </div>
      </SettingsStoreProvider>
    </ServicesProvider>,
  )
  const second = page.getByRole('button', { name: 'Play bar 2' })
  await expect.element(second, { timeout: 10_000 }).toBeVisible()
  await expect.element(page.getByRole('button', { name: 'Play bar 1' })).toBeVisible()
})

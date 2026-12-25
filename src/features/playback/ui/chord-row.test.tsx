import { afterEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { ServicesProvider } from '@/shared/lib/services'
import '@/styles/index.css'
import { symbolsRow } from '../model/chord-row'
import { ChordRow, RowStaff } from './ChordRow'

const { innerWidth, innerHeight } = window
afterEach(() => page.viewport(innerWidth, innerHeight))

describe('chords on staves in a lesson', () => {
  it('keeps every line inside a narrow page, the later ones too', async () => {
    await page.viewport(390, 844)
    await render(
      <ServicesProvider
        services={{ audio: createWebAudioOutput(), midi: null, arranger: createWebArranger() }}
      >
        <SettingsStoreProvider store={createSettingsStore()}>
          <div style={{ width: 326 }}>
            <ChordRow
              chords={symbolsRow(['C', 'F', 'G', 'C', 'Eb', 'Ab', 'Bb', 'Eb'])}
              onShow={() => undefined}
            >
              <RowStaff />
            </ChordRow>
          </div>
        </SettingsStoreProvider>
      </ServicesProvider>,
    )
    const staves = () => [...document.querySelectorAll('svg.definition-scale')]
    await expect.poll(() => staves().length, { timeout: 10_000 }).toBe(2)
    const widths = () => staves().map((each) => Math.round(each.getBoundingClientRect().width))
    await expect.poll(() => Math.max(...widths())).toBeLessThanOrEqual(326)
  })
})

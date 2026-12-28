import { afterEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { note } from '@piano/music'
import { ServicesProvider } from '@/shared/lib/services'
import { PageToolbarHost } from '@piano/ui'
import '@/styles/index.css'
import { symbolsRow } from '../model/chord-row'
import {
  PlayableProgression,
  ProgressionPlayButton,
  ProgressionFunctions,
  ProgressionStaff,
} from './PlayableProgression'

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
            <PlayableProgression
              chords={symbolsRow(['C', 'F', 'G', 'C', 'Eb', 'Ab', 'Bb', 'Eb'])}
              onShow={() => undefined}
            >
              <ProgressionStaff />
            </PlayableProgression>
          </div>
        </SettingsStoreProvider>
      </ServicesProvider>,
    )
    const staves = () => [...document.querySelectorAll('svg.definition-scale')]
    await expect.poll(() => staves().length, { timeout: 10_000 }).toBe(2)
    const widths = () => staves().map((each) => Math.round(each.getBoundingClientRect().width))
    await expect.poll(() => Math.max(...widths())).toBeLessThanOrEqual(326)
    await expect
      .poll(() => Math.abs((widths()[0] ?? 0) - (widths()[1] ?? 0)))
      .toBeLessThanOrEqual(1)
  })
})

describe('a progression on staves', () => {
  it.each([
    ['two chords', ['Fm/Ab', 'G']],
    ['one chord left for the second line', ['Cm', 'Fm', 'Bb', 'Eb', 'G']],
  ])('keeps %s clear of the barlines after a key signature', async (_, symbols) => {
    await page.viewport(402, 874)
    await render(
      <ServicesProvider
        services={{ audio: createWebAudioOutput(), midi: null, arranger: createWebArranger() }}
      >
        <SettingsStoreProvider store={createSettingsStore()}>
          <div style={{ width: 370 }}>
            <PlayableProgression
              chords={symbolsRow(symbols)}
              musicKey={{ tonic: note('C'), minor: true }}
              onShow={() => undefined}
            >
              <ProgressionStaff size="subject" />
            </PlayableProgression>
          </div>
        </SettingsStoreProvider>
      </ServicesProvider>,
    )
    const bars = () => [...document.querySelectorAll('g.measure')]
    await expect.poll(() => bars().length, { timeout: 10_000 }).toBe(symbols.length)
    const clearance = () =>
      Math.min(
        ...bars().flatMap((bar) => {
          const end = bar.querySelector('g.staff > path')?.getBoundingClientRect().right ?? 0
          return [...bar.querySelectorAll('.notehead')].map(
            (head) => end - head.getBoundingClientRect().right,
          )
        }),
      )
    await expect.poll(clearance).toBeGreaterThan(5)
    const edges = [...document.querySelectorAll('svg.definition-scale')].map(
      (svg) => svg.getBoundingClientRect().left,
    )
    expect(Math.max(...edges) - Math.min(...edges)).toBeLessThanOrEqual(1)
  })
})

describe('the steps between the chords of a row', () => {
  it('leads the last chord back to the first only while the row repeats', async () => {
    const [dominant, tonic] = symbolsRow(['G', 'C'])
    if (!dominant || !tonic) throw new Error('no chords')
    const screen = await render(
      <ServicesProvider
        services={{ audio: createWebAudioOutput(), midi: null, arranger: createWebArranger() }}
      >
        <SettingsStoreProvider store={createSettingsStore()}>
          <PageToolbarHost>
            <PlayableProgression
              chords={[
                { ...dominant, role: { role: 'tension' } },
                { ...tonic, role: { role: 'home' } },
              ]}
              onShow={() => undefined}
            >
              <ProgressionFunctions />
              <ProgressionPlayButton variant="bar" menu={{ label: 'More', actions: [] }} />
            </PlayableProgression>
          </PageToolbarHost>
        </SettingsStoreProvider>
      </ServicesProvider>,
    )
    await expect.element(screen.getByText('5th ↓')).toBeVisible()
    expect(screen.getByText('5th ↑').query()).toBeNull()
    await screen.getByRole('button', { name: 'Loop' }).click()
    await expect.element(screen.getByText('5th ↑')).toBeVisible()
  })
})

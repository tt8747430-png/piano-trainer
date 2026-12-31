import { afterEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { note, type Key } from '@piano/music'
import { ServicesProvider } from '@/shared/lib/services'
import { Button } from '@piano/ui'
import type { ShownKeys } from '@piano/ui/music'
import '@/styles/index.css'
import { symbolsRow, type RowChord } from '../model/chord-row'
import type { MusicSize } from '../model/music-lines'
import { ProgressionFunctions } from './ProgressionFunctions'
import { ProgressionStaff } from './ProgressionStaff'
import { useProgression } from './use-progression'

const silent = () => undefined

function Staff({
  chords,
  musicKey,
  size,
}: {
  chords: readonly RowChord[]
  musicKey?: Key
  size?: MusicSize
}) {
  const progression = useProgression({ chords, onShow: silent })
  return (
    <ProgressionStaff progression={progression} musicKey={musicKey} {...(size ? { size } : {})} />
  )
}

function Functions({ chords }: { chords: readonly RowChord[] }) {
  const progression = useProgression({ chords, onShow: silent })
  return (
    <>
      <ProgressionFunctions progression={progression} />
      <Button pressed={progression.looping} onClick={progression.onLoop}>
        {'Loop'}
      </Button>
    </>
  )
}

function Chosen({
  chords,
  onShow,
}: {
  chords: readonly RowChord[]
  onShow: (shown: ShownKeys) => void
}) {
  const progression = useProgression({ chords, onShow, chooses: true })
  return (
    <>
      <ProgressionFunctions progression={progression} />
      <ProgressionStaff progression={progression} size="subject" />
      <output aria-label="Chosen">{progression.sounding}</output>
    </>
  )
}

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
            <Staff chords={symbolsRow(['C', 'F', 'G', 'C', 'Eb', 'Ab', 'Bb', 'Eb'])} />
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
            <Staff
              chords={symbolsRow(symbols)}
              musicKey={{ tonic: note('C'), minor: true }}
              size="subject"
            />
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
          <Functions
            chords={[
              { ...dominant, role: { role: 'tension' } },
              { ...tonic, role: { role: 'home' } },
            ]}
          />
        </SettingsStoreProvider>
      </ServicesProvider>,
    )
    await expect.element(screen.getByText('5th ↓')).toBeVisible()
    expect(screen.getByText('5th ↑').query()).toBeNull()
    await screen.getByRole('button', { name: 'Loop' }).click()
    await expect.element(screen.getByText('5th ↑')).toBeVisible()
  })
})

describe('a chord tapped on the staff', () => {
  it('shows the hands its tile shows, and is the chord chosen', async () => {
    const shown: ShownKeys[] = []
    const [tonic, dominant] = symbolsRow(['C', 'G'])
    if (!tonic || !dominant) throw new Error('no chords')
    const screen = await render(
      <ServicesProvider
        services={{ audio: createWebAudioOutput(), midi: null, arranger: createWebArranger() }}
      >
        <SettingsStoreProvider store={createSettingsStore()}>
          <Chosen
            chords={[
              { ...tonic, role: { role: 'home' } },
              { ...dominant, role: { role: 'tension' } },
            ]}
            onShow={(keys) => shown.push(keys)}
          />
        </SettingsStoreProvider>
      </ServicesProvider>,
    )
    await expect.element(screen.getByRole('status', { name: 'Chosen' })).toHaveTextContent('0')
    const onStaff = screen.getByRole('button', { name: /^Play .*B/ })
    await expect.element(onStaff, { timeout: 10_000 }).toBeVisible()
    await onStaff.click()
    await expect.element(screen.getByRole('status', { name: 'Chosen' })).toHaveTextContent('1')
    await screen.getByRole('button', { name: /^G,/ }).click()
    expect(shown).toHaveLength(2)
    expect(shown[0]).toEqual(shown[1])
  })
})

import { afterEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { ServicesProvider } from '@/shared/lib/services'
import '@/styles/index.css'
import { ChordExamples } from './ChordExamples'

const { innerWidth, innerHeight } = window
afterEach(() => page.viewport(innerWidth, innerHeight))

const ENGRAVED = { timeout: 10_000 }
const ROOM = 358

const show = async (symbols: readonly string[]) => {
  await page.viewport(390, 844)
  const { container } = await render(
    <ServicesProvider
      services={{ audio: createWebAudioOutput(), midi: null, arranger: createWebArranger() }}
    >
      <SettingsStoreProvider store={createSettingsStore()}>
        <div style={{ width: ROOM, paddingTop: 100 }}>
          <p>The words above</p>
          <ChordExamples symbols={symbols} onShow={() => undefined} />
        </div>
      </SettingsStoreProvider>
    </ServicesProvider>,
  )
  await expect
    .poll(() => container.querySelectorAll('g.notehead').length, ENGRAVED)
    .toBeGreaterThan(symbols.length)
  return container
}

const boxOf = (element: Element) => element.getBoundingClientRect()
const wordsBox = (element: Element) => {
  const range = document.createRange()
  range.selectNodeContents(element)
  return range.getBoundingClientRect()
}

describe('chords shown on a staff in a lesson', () => {
  it('writes each symbol above the notes, however high they reach', async () => {
    const container = await show(['G9', 'G13'])
    const button = page.getByRole('button', { name: /G13/ }).first()
    await expect.element(button).toBeVisible()
    const top = () => wordsBox(button.element()).top
    await expect
      .poll(top)
      .toBeGreaterThanOrEqual(boxOf(page.getByText('The words above').element()).bottom)
    const highest = Math.min(
      ...[...container.querySelectorAll('g.notehead')].map((head) => boxOf(head).top),
    )
    expect(wordsBox(button.element()).bottom).toBeLessThanOrEqual(highest)
  })

  it('shows every chord on a phone, with nothing cut off', async () => {
    const container = await show(['G9', 'G13', 'G7b9', 'G7#11', 'G7#9', 'G7b13'])
    const left = boxOf(container.firstElementChild ?? container).left
    await expect
      .poll(() =>
        Math.max(...[...container.querySelectorAll('svg')].map((svg) => boxOf(svg).right)),
      )
      .toBeLessThanOrEqual(left + ROOM + 1)
  })

  it('writes the time signature on the first line only', async () => {
    const container = await show(['C', 'F', 'C', 'G', 'C'])
    const lines = () =>
      [...container.querySelectorAll('svg')]
        .filter((svg) => !svg.parentElement?.closest('svg') && svg.querySelector('g.clef'))
        .map((svg) => svg.querySelector('g.meterSig use') !== null)
    await expect.poll(lines, ENGRAVED).toEqual([true, false])
  })

  it('starts each symbol over its own chord, past the clef', async () => {
    const container = await show(['C', 'F', 'G'])
    const heads = [...container.querySelectorAll('g.notehead')].map((head) => boxOf(head).left)
    const symbols = page.getByRole('button', { name: /^Play bar \d/ })
    await expect.poll(() => symbols.elements().length, ENGRAVED).toBe(3)
    for (const symbol of symbols.elements()) {
      const { left, right } = boxOf(symbol)
      const chord = Math.min(...heads.filter((head) => head >= left && head < right))
      expect(Math.abs(wordsBox(symbol).left - chord)).toBeLessThanOrEqual(3)
    }
  })
})

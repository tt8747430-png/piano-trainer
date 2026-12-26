import type { ComponentProps } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { ServicesProvider } from '@/shared/lib/services'
import '@/styles/index.css'
import { VoicingsExample } from './VoicingsExample'

const { innerWidth, innerHeight } = window
afterEach(() => page.viewport(innerWidth, innerHeight))

const ENGRAVED = { timeout: 10_000 }
const ROOM = 358
const SIX = ['Dm9', 'G13', 'Cmaj9', 'Fmaj9', 'Bm7b5', 'E7b9'].map((symbol) => ({
  symbol,
  hands: 'C3 | E4 B4 D5',
}))

const show = async (
  voicings: ComponentProps<typeof VoicingsExample>['voicings'],
  onShow: ComponentProps<typeof VoicingsExample>['onShow'] = () => undefined,
) => {
  await page.viewport(390, 844)
  const { container } = await render(
    <ServicesProvider
      services={{ audio: createWebAudioOutput(), midi: null, arranger: createWebArranger() }}
    >
      <SettingsStoreProvider store={createSettingsStore()}>
        <div style={{ width: ROOM }}>
          <VoicingsExample voicings={voicings} onShow={onShow} />
        </div>
      </SettingsStoreProvider>
    </ServicesProvider>,
  )
  return container
}

describe('voicings shown on a staff in a lesson', () => {
  it('shows every voicing on a phone, with nothing cut off', async () => {
    const container = await show(SIX)
    await expect
      .poll(() => container.querySelectorAll('g.notehead').length, ENGRAVED)
      .toBe(SIX.length * 4)
    const { left } = container.getBoundingClientRect()
    const reach = () =>
      Math.max(
        ...[...container.querySelectorAll('svg.definition-scale')].map(
          (staff) => staff.getBoundingClientRect().right,
        ),
      )
    await expect.poll(reach).toBeLessThanOrEqual(left + ROOM + 1)
  })

  it('breaks a long symbol before its bracket, never inside it', async () => {
    await show([{ symbol: 'Cm(maj9)', hands: 'C3 | Eb4 B4 D5' }])
    const symbol = page.getByRole('listitem').getByText('Cm(maj9)').element()
    const words = document.createTreeWalker(symbol, NodeFilter.SHOW_TEXT)
    const rows: number[] = []
    for (let node = words.nextNode(); node; node = words.nextNode())
      for (const [at, letter] of [...(node.textContent ?? '')].entries()) {
        const range = document.createRange()
        range.setStart(node, at)
        range.setEnd(node, at + 1)
        if ('(maj9)'.includes(letter)) rows.push(range.getBoundingClientRect().top)
      }
    expect(new Set(rows.slice(-6)).size).toBe(1)
  })

  it('marks every key of the chord that is tapped, a note outside its symbol too', async () => {
    const onShow = vi.fn<ComponentProps<typeof VoicingsExample>['onShow']>()
    await show([{ symbol: 'G7', hands: 'F3 B3 | Eb4 G4' }], onShow)
    await page.getByRole('listitem').getByRole('button').click()
    const shown = onShow.mock.lastCall?.[0]
    expect(shown?.keys).toEqual([53, 59, 63, 67])
    expect([...(shown?.marks ?? [])].map(([key, { tone }]) => [key, tone])).toEqual([
      [53, '7th'],
      [59, '3rd'],
      [63, 'scale'],
      [67, 'root'],
    ])
  })

  it('marks the keys of an example that is named by its interval, not a chord', async () => {
    const onShow = vi.fn<ComponentProps<typeof VoicingsExample>['onShow']>()
    await show([{ symbol: 'C–F', hands: '| C4 F4' }], onShow)
    await page.getByRole('listitem').getByRole('button').click()
    expect([...(onShow.mock.lastCall?.[0].marks.keys() ?? [])]).toEqual([60, 65])
  })
})

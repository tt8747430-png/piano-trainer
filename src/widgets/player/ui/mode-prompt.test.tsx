import '@/styles/index.css'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { note } from '@piano/music'
import { ModePrompt } from './ModePrompt'
import { PlayerArea } from './PlayerArea'
import { PlayerScreen } from './PlayerScreen'

const heightOf = () => page.getByTestId('prompt').element().getBoundingClientRect().height

it('keeps its height while it has nothing to say, so the score above stays still', async () => {
  const { rerender } = await render(
    <div data-testid="prompt">
      <ModePrompt feedback={{ kind: 'right' }} />
    </div>,
  )
  const speaking = heightOf()
  await rerender(
    <div data-testid="prompt">
      <ModePrompt feedback={null} />
    </div>,
  )
  expect(speaking).toBeGreaterThan(30)
  expect(heightOf()).toBe(speaking)
})

it.each([150, 370])('says how the run went on one line in %i px', async (width) => {
  const finished = {
    kind: 'finished',
    score: 94,
    hardest: null,
    weak: [],
    slips: {},
    pauses: {},
    played: {},
    bars: 3,
  } as const
  await render(
    <div data-testid="prompt" style={{ width }}>
      <ModePrompt feedback={finished} className="justify-start" />
    </div>,
  )
  expect(heightOf()).toBe(44)
  await expect.element(page.getByText(/94%/).first()).toBeInTheDocument()
})

const BOTH_HANDS = {
  kind: 'play',
  notes: [
    { hand: 'lh', notes: [note('G')], got: [] },
    { hand: 'rh', notes: [note('G'), note('B'), note('D')], got: [] },
  ],
} as const

it('names both hands’ keys in one row where there is little room', async () => {
  await render(
    <div data-testid="prompt" style={{ width: 210 }}>
      <ModePrompt feedback={BOTH_HANDS} />
    </div>,
  )
  expect(heightOf()).toBe(44)
})

it('stands in a row of its own above the keys, never over the bar, in the page’s own colours, on a phone held sideways', async () => {
  await page.viewport(844, 390)
  await render(
    <div style={{ height: 390, paddingTop: 64 }}>
      <PlayerScreen>
        <PlayerArea area="sheet">
          <div style={{ height: 200 }} />
        </PlayerArea>
        <PlayerArea area="status">
          <div data-testid="prompt">
            <ModePrompt feedback={BOTH_HANDS} />
          </div>
        </PlayerArea>
      </PlayerScreen>
    </div>,
  )
  const { top } = page.getByTestId('prompt').element().getBoundingClientRect()
  expect(top).toBeGreaterThanOrEqual(264)
  expect(heightOf()).toBeLessThanOrEqual(44)
  const text = (at: Element) => getComputedStyle(at).getPropertyValue('--foreground')
  expect(text(page.getByTestId('prompt').element())).toBe(text(document.documentElement))
})

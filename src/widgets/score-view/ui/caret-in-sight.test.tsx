import { ScorePaper } from '@piano/ui/music'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { TICKS_PER_BEAT } from '@piano/music'
import { SLOT_HOOK } from '@piano/ui/lib'
import { allLocalesReady } from '@/shared/i18n'
import type { ScoreLayout } from '@piano/ui/score'
import '@/styles/index.css'
import { caretBox } from '../model/editor-marks'
import { CaretInSight } from './CaretInSight'

await allLocalesReady()

const BAR = 4 * TICKS_PER_BEAT
const BAR_WIDTH = 200

const layoutOf = (bars: number): ScoreLayout => ({
  width: bars * BAR_WIDTH,
  height: 200,
  staffTop: 60,
  staffBottom: 100,
  staves: { treble: { top: 60, bottom: 100 } },
  measures: Array.from({ length: bars }, (_, at) => ({
    startTick: at * BAR,
    ticks: BAR,
    x: at * BAR_WIDTH,
    width: BAR_WIDTH,
    notes: at * BAR_WIDTH,
  })),
  onsets: Array.from({ length: bars }, (_, at) => ({ tick: at * BAR, x: at * BAR_WIDTH + 20 })),
})

const LEAD = 90

const Score = ({ bars, bar }: { bars: number; bar: number }) => {
  const layout = layoutOf(bars)
  return (
    <div style={{ position: 'fixed', inset: 0 }}>
      <ScorePaper form="panorama">
        <div
          {...SLOT_HOOK.on('sheet-system')}
          style={{ position: 'relative', width: layout.width, height: layout.height }}
        >
          <CaretInSight
            box={caretBox(layout, {
              staves: ['rh'],
              tick: bar * BAR,
              row: { height: 20, size: 1 },
            })}
          />
          <div
            {...SLOT_HOOK.on('magic-margin')}
            style={{ position: 'absolute', left: 0, width: LEAD, height: 200 }}
          />
        </div>
      </ScorePaper>
    </div>
  )
}

const boxOf = (slot: 'caret-place' | 'sheet-system' | 'magic-margin') =>
  document.querySelector(SLOT_HOOK.is(slot))?.getBoundingClientRect() ?? new DOMRect(Number.NaN)
const caretX = () => boxOf('caret-place').left
const inSight = () => {
  const margin = boxOf('sheet-system').left < 0 ? boxOf('magic-margin').width : 0
  return caretX() > margin && caretX() < 390
}

it('keeps the caret in sight as it moves along the music, and back', async () => {
  await page.viewport(390, 844)
  const screen = await render(<Score bars={12} bar={0} />)
  await expect.poll(inSight).toBe(true)
  for (const bar of [1, 2, 3, 6, 11, 5, 0]) {
    await screen.rerender(<Score bars={12} bar={bar} />)
    await expect.poll(inSight, { message: `bar ${bar + 1}` }).toBe(true)
  }
})

it('stays at the caret when the music grows under it', async () => {
  await page.viewport(390, 844)
  const screen = await render(<Score bars={8} bar={6} />)
  await expect.poll(inSight).toBe(true)
  await new Promise((done) => setTimeout(done, 200))
  const before = caretX()
  await screen.rerender(<Score bars={14} bar={6} />)
  await new Promise((done) => setTimeout(done, 200))
  expect(caretX()).toBeCloseTo(before, 0)
})

const opened = async (height: number) => {
  await render(
    <div style={{ height, overflowY: 'auto', position: 'relative' }} data-testid="scroller">
      <div style={{ height: 120 }} />
      <div
        {...SLOT_HOOK.on('sheet-system')}
        style={{ position: 'relative', width: 300, height: 1200 }}
      >
        <CaretInSight box={{ left: 20, top: 0, height: 100 }} />
      </div>
    </div>,
  )
  await new Promise((done) => setTimeout(done, 200))
  return page.getByTestId('scroller').element().scrollTop
}

it.each([
  { height: 200, scrolls: false },
  { height: 140, scrolls: true },
])(
  'opens at the title of the score unless less than half of the caret shows, $height high',
  async ({ height, scrolls }) => {
    expect((await opened(height)) > 0).toBe(scrolls)
  },
)

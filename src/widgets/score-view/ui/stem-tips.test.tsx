import { expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import { elementsIn } from '@/shared/lib'
import type { ScoreLayout } from '@/shared/ui/score'
import '@/styles/index.css'
import type { SystemBars } from '../model/system-music'
import { StemTips } from './StemTips'

await allLocalesReady()

const SYSTEM: SystemBars = {
  section: 0,
  system: 0,
  start: 0,
  bars: [],
  labels: [],
  numbers: [],
  pickup: false,
}
const TICKS = [0, 1, 2, 3]
const LAYOUT: ScoreLayout = {
  width: 400,
  height: 200,
  staffTop: 60,
  staffBottom: 100,
  staves: { treble: { top: 60, bottom: 100 } },
  measures: [],
  onsets: [],
  columns: TICKS.map((tick) => ({
    staff: 'treble',
    tick,
    left: 50 + tick * 80,
    right: 61 + tick * 80,
    top: 50,
    bottom: 90,
    tip: { x: 60 + tick * 80, y: 50, up: true, beams: false, beamed: false },
  })),
}
const nothing = () => undefined

it('draws a stem handle for the chosen note and the one under the mouse, not for every note', async () => {
  const { container } = await render(
    <div style={{ position: 'fixed', inset: 0 }}>
      <StemTips
        layout={LAYOUT}
        system={SYSTEM}
        onBeam={nothing}
        onStem={nothing}
        chosen={{ tick: 1, staff: 'treble' }}
      />
    </div>,
  )
  const tips = () => elementsIn(container, '[data-slot=stem-tip]', HTMLElement)
  const handled = () => tips().flatMap((tip, at) => (tip.querySelector('svg') ? [at] : []))
  expect(tips()).toHaveLength(TICKS.length)
  expect(handled()).toEqual([1])
  const third = tips()[2]
  if (!third) throw new Error('No third stem')
  await userEvent.hover(third)
  await expect.poll(handled).toEqual([1, 2])
  const last = tips()[3]
  if (!last) throw new Error('No last stem')
  await userEvent.hover(last)
  await expect.poll(handled).toEqual([1, 3])
})

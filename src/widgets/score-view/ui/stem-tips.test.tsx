import { expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import { elementsIn } from '@piano/ui/lib'
import type { ScoreLayout } from '@piano/ui/score'
import '@/styles/index.css'
import type { StemGestures } from '../model/sheet-gestures'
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
    voice: 1,
    left: 50 + tick * 80,
    right: 61 + tick * 80,
    top: 50,
    bottom: 90,
    tip: { x: 60 + tick * 80, y: 50, up: true, beams: false, beamed: false },
  })),
}
const STILL: StemGestures = {
  onBeam: () => undefined,
  onEighths: () => undefined,
  onStem: () => undefined,
  onStemLength: () => undefined,
  onBeamEnd: () => undefined,
}

it('draws a stem handle for the chosen note and the one under the mouse, not for every note', async () => {
  const { container } = await render(
    <div style={{ position: 'fixed', inset: 0 }}>
      <StemTips
        layout={LAYOUT}
        system={SYSTEM}
        chosen={{ tick: 1, staff: 'treble' }}
        onPlace={() => undefined}
        gestures={STILL}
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

it.each([
  ['touch', 0, 0],
  ['touch', 1, 1],
  ['mouse', 0, 1],
] as const)('a %s drag from stem %i changes %i stems', async (pointerType, at, changes) => {
  const onStem = vi.fn()
  const { container } = await render(
    <div style={{ position: 'fixed', inset: 0 }}>
      <StemTips
        layout={LAYOUT}
        system={SYSTEM}
        chosen={{ tick: 1, staff: 'treble' }}
        onPlace={() => undefined}
        gestures={{ ...STILL, onStem }}
      />
    </div>,
  )
  const tip = [...elementsIn(container, '[data-slot=stem-tip]', HTMLElement)][at]
  if (!tip) throw new Error('No stem')
  const x = 60 + at * 80
  const send = (type: string, clientY: number) =>
    tip.dispatchEvent(
      new PointerEvent(type, { pointerId: 1, pointerType, clientX: x, clientY, bubbles: true }),
    )
  send('pointerdown', 50)
  send('pointermove', 80)
  send('pointermove', 120)
  send('pointerup', 120)
  expect(onStem).toHaveBeenCalledTimes(changes)
  expect(getComputedStyle(tip).touchAction).toBe(at === 1 ? 'none' : 'auto')
})

it.each(['mouse', 'touch'])(
  'a %s tap on a beam chooses the note nearest to it',
  async (pointerType) => {
    const onPlace = vi.fn()
    const beamed: ScoreLayout = {
      ...LAYOUT,
      columns: TICKS.map((tick) => ({
        staff: 'treble',
        tick,
        voice: 1,
        left: 50 + tick * 80,
        right: 61 + tick * 80,
        top: 50,
        bottom: 90,
        tip: { x: 60 + tick * 80, y: 50, up: true, beams: true, beamed: true, beam: 'first' },
      })),
    }
    const { container } = await render(
      <div style={{ position: 'fixed', inset: 0 }}>
        <StemTips
          layout={beamed}
          system={SYSTEM}
          chosen={null}
          onPlace={onPlace}
          gestures={STILL}
        />
      </div>,
    )
    const beam = elementsIn(container, '[data-slot=beam-grip]', HTMLElement)[0]
    if (!beam) throw new Error('No beam')
    for (const type of ['pointerdown', 'pointerup'])
      beam.dispatchEvent(
        new PointerEvent(type, {
          pointerId: 1,
          pointerType,
          clientX: 200,
          clientY: 50,
          bubbles: true,
        }),
      )
    expect(onPlace).toHaveBeenCalledExactlyOnceWith(2, 'rh', false, { voice: 1 })
  },
)

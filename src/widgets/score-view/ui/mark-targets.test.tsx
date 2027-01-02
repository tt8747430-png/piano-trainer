import { expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import { TICKS_PER_BEAT } from '@piano/music'
import type { ScoreLayout } from '@piano/ui/score'
import '@/styles/index.css'
import type { MarkGestures } from '../model/sheet-gestures'
import type { SystemBars } from '../model/system-music'
import { MarkTargets } from './MarkTargets'

await allLocalesReady()

const HAIRPIN = { left: 100, right: 145, top: 110, bottom: 120 }
const TO = 2 * TICKS_PER_BEAT

const LAYOUT: ScoreLayout = {
  width: 400,
  height: 200,
  staffTop: 60,
  staffBottom: 100,
  staves: { treble: { top: 60, bottom: 100 } },
  measures: [{ startTick: 0, ticks: 4 * TICKS_PER_BEAT, x: 0, width: 400, notes: 100 }],
  onsets: [],
  marks: [{ id: 'h', staff: 'treble', tick: 0, to: TO, kind: 'hairpin', ...HAIRPIN }],
}

const SYSTEM: SystemBars = {
  section: 0,
  system: 0,
  bars: [],
  start: 0,
  labels: [],
  pickup: false,
  numbers: [],
}

const GESTURES: MarkGestures = {
  onChoose: vi.fn(),
  onHold: () => false,
  onOpen: vi.fn(),
  onMove: () => false,
  onStretch: () => false,
  placeOf: () => null,
  onPlace: () => false,
  onFlip: vi.fn(),
  archOf: () => ({ x: 0, y: 0 }),
  onArch: () => false,
  slurEndOf: () => ({ x: 0, y: 0 }),
  onSlurEnd: () => false,
  onCopy: vi.fn(),
  onRemove: vi.fn(),
  onWedge: vi.fn(),
}

const slotAt = (x: number) => {
  const under = document.elementFromPoint(x, 115)
  return under instanceof HTMLElement
    ? under.closest('[data-slot]')?.getAttribute('data-slot')
    : undefined
}

it('gives a short hairpin’s ends to the handles and its middle to the hairpin', async () => {
  await render(
    <div style={{ position: 'fixed', inset: 0 }}>
      <MarkTargets
        held={[]}
        layout={LAYOUT}
        system={SYSTEM}
        chosen={[{ layer: 'rh', tick: 0, to: TO, kind: 'hairpin' }]}
        gestures={GESTURES}
      />
    </div>,
  )
  await expect.poll(() => slotAt(HAIRPIN.left)).toBe('mark-end')
  expect(slotAt(HAIRPIN.right)).toBe('mark-end')
  expect(slotAt((HAIRPIN.left + HAIRPIN.right) / 2)).toBe('mark-target')
})

it('gives a press to the nearer of two signs that stand close together', async () => {
  const onChoose = vi.fn()
  const at = { staff: 'treble', tick: 0, left: 200, right: 204 } as const
  const { container } = await render(
    <div style={{ position: 'fixed', inset: 0 }}>
      <MarkTargets
        held={[]}
        layout={{
          ...LAYOUT,
          marks: [
            { id: 'dot', kind: 'staccato', ...at, top: 50, bottom: 53 },
            { id: 'line', kind: 'tenuto', ...at, top: 43, bottom: 45 },
          ],
        }}
        system={SYSTEM}
        chosen={[]}
        gestures={{ ...GESTURES, onChoose }}
      />
    </div>,
  )
  const top = container.querySelector('[data-slot=mark-target]:last-of-type')
  for (const [pointerType, clientY, kind] of [
    ['touch', 52, 'staccato'],
    ['touch', 44, 'tenuto'],
    ['mouse', 50, 'staccato'],
  ] as const) {
    onChoose.mockClear()
    const press = { clientX: 202, clientY, pointerType, bubbles: true }
    top?.dispatchEvent(new PointerEvent('pointerdown', { ...press, buttons: 1 }))
    top?.dispatchEvent(new PointerEvent('pointerup', press))
    expect(onChoose).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ kind }), false)
  }
})

it('keeps several chosen signs in hand for a drag, and a tap chooses the one pressed', async () => {
  const onChoose = vi.fn()
  const onPlace = vi.fn(() => true)
  await render(
    <div style={{ position: 'fixed', inset: 0 }}>
      <MarkTargets
        held={[]}
        layout={LAYOUT}
        system={SYSTEM}
        chosen={[
          { layer: 'rh', tick: 0, to: TO, kind: 'hairpin' },
          { layer: 'rh', tick: TO, kind: 'dynamic' },
        ]}
        gestures={{
          ...GESTURES,
          onChoose,
          onPlace,
          onHold: () => true,
          placeOf: () => ({ along: 0, by: 0 }),
        }}
      />
    </div>,
  )
  const press = (type: string, x: number) =>
    document
      .elementFromPoint(122, 115)
      ?.dispatchEvent(
        new PointerEvent(type, {
          bubbles: true,
          pointerId: 1,
          button: 0,
          clientX: x,
          clientY: 115,
        }),
      )
  press('pointerdown', 122)
  press('pointermove', 150)
  press('pointerup', 150)
  expect(onPlace).toHaveBeenCalled()
  expect(onChoose).not.toHaveBeenCalled()
  press('pointerdown', 122)
  press('pointerup', 122)
  expect(onChoose).toHaveBeenCalledExactlyOnceWith(
    expect.objectContaining({ kind: 'hairpin' }),
    false,
  )
})

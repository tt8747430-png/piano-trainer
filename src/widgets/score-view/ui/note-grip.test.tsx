import { expect, it, vi } from 'vitest'
import { cdp } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import type { ScoreLayout } from '@piano/ui/score'
import '@/styles/index.css'
import { NoteGrip } from './NoteGrip'
import { ScoreTarget } from './ScoreTarget'

await allLocalesReady()

const HEAD = { left: 100, right: 111, top: 60, bottom: 68 }
const LEDGER = { left: 100, right: 111, top: 150, bottom: 158 }

const layoutOf = (head: typeof HEAD): ScoreLayout => ({
  width: 400,
  height: 200,
  staffTop: 60,
  staffBottom: 100,
  staves: { treble: { top: 60, bottom: 100 } },
  measures: [{ startTick: 0, ticks: 1, x: 0, width: 400, notes: 100 }],
  onsets: [{ tick: 0, x: 100 }],
  heads: [{ id: 'n1', staff: 'treble', tick: 0, index: 0, voice: 1, ...head }],
})

const slotOn = (head: typeof HEAD) => {
  const under = document.elementFromPoint(
    (head.left + head.right) / 2,
    (head.top + head.bottom) / 2,
  )
  return under instanceof HTMLElement ? under.dataset['slot'] : undefined
}

it('lies over the chosen notehead, above a chord symbol that reaches down to it', async () => {
  await render(
    <div style={{ position: 'fixed', inset: 0 }}>
      <NoteGrip layout={layoutOf(HEAD)} caret={0} staff="treble" onHeads />
      <ScoreTarget
        name="G"
        data-slot="chord-target"
        box={{ left: 80, top: 30, width: 60, height: 44 }}
      />
    </div>,
  )
  await expect.poll(() => slotOn(HEAD)).toBe('note-grip')
})

it('reaches a note on ledger lines far from the staff', async () => {
  await render(
    <div style={{ position: 'fixed', inset: 0 }}>
      <NoteGrip layout={layoutOf(LEDGER)} caret={0} staff="treble" onHeads />
    </div>,
  )
  await expect.poll(() => slotOn(LEDGER)).toBe('note-grip')
})

it('takes the finger that lands on it, also with a button beside it', async () => {
  const grab = vi.fn()
  const button = vi.fn()
  await render(
    <div style={{ position: 'fixed', inset: 0 }}>
      <NoteGrip
        layout={layoutOf(HEAD)}
        caret={0}
        staff="treble"
        onHeads={false}
        onPointerDown={grab}
      />
      <button
        type="button"
        aria-label="Clef"
        onPointerDown={button}
        style={{ position: 'absolute', left: 60, top: 60, width: 34, height: 40, zIndex: 30 }}
      />
    </div>,
  )
  await expect
    .poll(() => document.elementFromPoint(98, 80)?.getAttribute('data-slot'))
    .toBe('note-grip')
  const frame = window.frameElement?.getBoundingClientRect()
  const scale = frame ? frame.width / window.innerWidth : 1
  const at = { x: (frame?.left ?? 0) + 98 * scale, y: (frame?.top ?? 0) + 80 * scale }
  await cdp().send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ ...at, radiusX: 15, radiusY: 15 }],
  })
  await cdp().send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await expect.poll(() => grab.mock.calls.length + button.mock.calls.length).toBe(1)
  expect(grab).toHaveBeenCalledOnce()
})

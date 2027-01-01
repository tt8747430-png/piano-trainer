import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { useSheetChoice } from './use-sheet-choice'

const reach = vi.fn()
const at = vi.fn()

beforeEach(() => {
  reach.mockClear()
  at.mockClear()
})

function Bars() {
  const target = useSheetChoice({ at, reach })
  return [0, 1].map((bar) => (
    <button
      key={bar}
      type="button"
      {...target(bar, { x: 0, y: 0 })}
      style={{ position: 'absolute', left: bar * 100, top: 0, width: 100, height: 100 }}
    >
      {bar + 1}
    </button>
  ))
}

it('does not go on choosing bars once the mouse was let go outside the sheet', async () => {
  await render(<Bars />)
  const bar = page.getByRole('button', { name: '1' }).element()
  const mouse = (type: string, clientX: number, buttons: number) =>
    bar.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        pointerId: 1,
        pointerType: 'mouse',
        clientX,
        clientY: 50,
        buttons,
      }),
    )
  mouse('pointerdown', 20, 1)
  mouse('pointermove', 60, 1)
  expect(at).toHaveBeenCalledOnce()
  mouse('pointermove', 150, 0)
  expect(reach).not.toHaveBeenCalled()
})

it.each([
  ['pitch', { x: 20, y: 90 }, () => new PointerEvent('pointercancel', { bubbles: true })],
  [
    'length',
    { x: 90, y: 20 },
    () => new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
  ],
])('calls the drag of a note’s %s off once, and moves it no more', async (_what, to, off) => {
  const moved = { pull: vi.fn(), stretch: vi.fn(), callOff: vi.fn() }
  function Note() {
    const target = useSheetChoice({ at, reach, grab: () => true, ...moved })
    return (
      <button type="button" {...target(0, { x: 0, y: 0 })} style={{ width: 100, height: 100 }}>
        1
      </button>
    )
  }
  await render(<Note />)
  const note = page.getByRole('button', { name: '1' }).element()
  vi.spyOn(note, 'setPointerCapture').mockReturnValue()
  const mouse = (type: string, clientX: number, clientY: number) =>
    note.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        pointerId: 1,
        pointerType: 'mouse',
        clientX,
        clientY,
        buttons: 1,
      }),
    )
  mouse('pointerdown', 20, 20)
  mouse('pointermove', to.x, to.y)
  const change = to.y > to.x ? moved.pull : moved.stretch
  expect(change).toHaveBeenLastCalledWith(70)
  note.dispatchEvent(off())
  mouse('pointermove', 20, 20)
  mouse('pointerup', 20, 20)
  expect(moved.callOff).toHaveBeenCalledOnce()
  expect(change).toHaveBeenCalledOnce()
})

describe('a finger on the sheet', () => {
  const HOLD_MS = 450

  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  async function finger() {
    await render(<Bars />)
    const bar = page.getByRole('button', { name: '1' }).element()
    return (type: string, clientX: number, pointerId = 1) =>
      bar.dispatchEvent(
        new PointerEvent(type, {
          bubbles: true,
          pointerId,
          pointerType: 'touch',
          clientX,
          clientY: 50,
          buttons: type === 'pointerup' ? 0 : 1,
        }),
      )
  }

  it('chooses the bar it is held on, with one short buzz, and reaches the bars it is drawn over', async () => {
    const buzz = vi.spyOn(navigator, 'vibrate').mockReturnValue(true)
    const touch = await finger()
    touch('pointerdown', 20)
    vi.advanceTimersByTime(HOLD_MS - 1)
    expect(at).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(at).toHaveBeenCalledExactlyOnceWith(0, { x: 20, y: 50 }, false, true)
    expect(buzz).toHaveBeenCalledExactlyOnceWith(16)
    touch('pointermove', 150)
    touch('pointermove', 160)
    expect(reach).toHaveBeenCalledExactlyOnceWith(1)
    touch('pointerup', 160)
    touch('pointermove', 20)
    expect(reach).toHaveBeenCalledOnce()
  })

  it('scrolls the sheet instead when it moves before the hold is over', async () => {
    const touch = await finger()
    touch('pointerdown', 20)
    touch('pointermove', 40)
    vi.advanceTimersByTime(HOLD_MS)
    touch('pointermove', 150)
    expect(at).not.toHaveBeenCalled()
    expect(reach).not.toHaveBeenCalled()
  })

  it('leaves the choice to the finger that made it', async () => {
    const touch = await finger()
    touch('pointerdown', 20)
    vi.advanceTimersByTime(HOLD_MS)
    touch('pointermove', 150, 2)
    expect(reach).not.toHaveBeenCalled()
  })
})

import { expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { useSheetChoice } from './use-sheet-choice'

const reach = vi.fn()
const at = vi.fn()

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

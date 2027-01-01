import { expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { FrameGrip } from './FrameGrip'

const grip = (side: number, onMove: () => void) => (
  <FrameGrip
    id="one"
    label="Staves"
    side={side}
    style={{ left: 50, top: 50, width: 100, height: 40 }}
    onMove={onMove}
  />
)

it.each([
  ['moves to the side where it can', 60, 1],
  ['stays where it only moves up and down', 0, 0],
])('a frame %s by the sideways arrows', async (_, side, moves) => {
  const onMove = vi.fn()
  await render(grip(side, onMove))
  await userEvent.keyboard('{Tab}{ArrowLeft}')
  expect(onMove).toHaveBeenCalledTimes(moves)
})

it('a frame taken away while it is dragged is not moved when the finger lifts', async () => {
  const onMove = vi.fn()
  const screen = await render(grip(60, onMove))
  const at = (type: string, clientY: number) =>
    new PointerEvent(type, { bubbles: true, button: 0, pointerId: 7, clientX: 60, clientY })
  page.getByRole('button', { name: 'Staves' }).element().dispatchEvent(at('pointerdown', 60))
  window.dispatchEvent(at('pointermove', 90))
  await screen.unmount()
  window.dispatchEvent(at('pointerup', 90))
  expect(onMove).not.toHaveBeenCalled()
})

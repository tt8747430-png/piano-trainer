import { expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { LongPressOver } from './long-press-over'
import { useScoreDrag } from './use-score-drag'

function Thing({ onMove }: { onMove: () => void }) {
  const drag = useScoreDrag()
  return <button onPointerDown={(event) => drag(event, onMove, () => undefined)}>Thing</button>
}

const move = (clientX: number, clientY: number) =>
  window.dispatchEvent(new PointerEvent('pointermove', { clientX, clientY }))

it('calls the long press off once the thing has moved, not at a resting finger’s tremble', async () => {
  const over = vi.fn()
  const moved = vi.fn()
  const screen = await render(
    <LongPressOver value={over}>
      <Thing onMove={moved} />
    </LongPressOver>,
  )
  screen
    .getByText('Thing')
    .element()
    .dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: 50, clientY: 50 }))
  move(52, 51)
  expect(moved).toHaveBeenCalledOnce()
  expect(over).not.toHaveBeenCalled()
  move(50, 45)
  move(50, 40)
  expect(over).toHaveBeenCalledOnce()
  window.dispatchEvent(new PointerEvent('pointerup'))
})

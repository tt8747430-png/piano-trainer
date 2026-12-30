import { expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { elementIn } from '../../lib/elements'
import { PickerCell } from './PickerGrid'
import { TileDrop } from './use-tile-drag'
import '@/styles/index.css'

const at = (type: string, clientX: number, clientY: number) =>
  new PointerEvent(type, {
    bubbles: true,
    button: 0,
    pointerId: 7,
    pointerType: 'pen',
    clientX,
    clientY,
  })

it.each([
  ['a note', true, 1],
  ['bare paper', false, 0],
])('a picker’s tile dropped on %s is written there', async (_, onNote, written) => {
  const drop = vi.fn(() => onNote)
  const write = vi.fn()
  await render(
    <TileDrop value={drop}>
      <PickerCell label="Bass clef" pressed={false} onClick={write}>
        F
      </PickerCell>
    </TileDrop>,
  )
  const tile = page.getByRole('button', { name: 'Bass clef' }).element()
  tile.dispatchEvent(at('pointerdown', 10, 10))
  window.dispatchEvent(at('pointermove', 200, 120))
  await vi.waitFor(() =>
    expect(elementIn(document.body, 'body > .layer', HTMLElement)).not.toBeNull(),
  )
  window.dispatchEvent(at('pointerup', 200, 120))
  expect(drop).toHaveBeenCalledWith(200, 120)
  await new Promise((done) => setTimeout(done, 100))
  expect(write).toHaveBeenCalledTimes(written)
})

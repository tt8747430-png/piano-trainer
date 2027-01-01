import { useState } from 'react'
import { expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { elementIn } from '../../lib/elements'
import { ToolsPaused } from '../../tools-paused'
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

function WaitingClef({ write }: { write: () => void }) {
  const [chosen, setChosen] = useState(false)
  const drop = () => {
    setChosen(true)
    return true
  }
  return (
    <ToolsPaused value={chosen ? null : 'Choose a note.'}>
      <TileDrop value={drop}>
        <PickerCell label="Bass clef" pressed={false} onClick={write}>
          F
        </PickerCell>
      </TileDrop>
    </ToolsPaused>
  )
}

it('a picker’s tile that waits for a note is written on the note it is dropped on', async () => {
  const write = vi.fn()
  await render(<WaitingClef write={write} />)
  const tile = page.getByRole('button', { name: 'Bass clef' }).element()
  tile.dispatchEvent(at('pointerdown', 10, 10))
  window.dispatchEvent(at('pointermove', 200, 120))
  window.dispatchEvent(at('pointerup', 200, 120))
  await vi.waitFor(() => expect(write).toHaveBeenCalledOnce())
})

it('a picker’s tile taken away while it is dragged is dropped nowhere', async () => {
  const drop = vi.fn(() => true)
  const screen = await render(
    <TileDrop value={drop}>
      <PickerCell label="Bass clef" pressed={false} onClick={vi.fn()}>
        F
      </PickerCell>
    </TileDrop>,
  )
  page
    .getByRole('button', { name: 'Bass clef' })
    .element()
    .dispatchEvent(at('pointerdown', 10, 10))
  window.dispatchEvent(at('pointermove', 200, 120))
  await screen.unmount()
  window.dispatchEvent(at('pointerup', 200, 120))
  expect(drop).not.toHaveBeenCalled()
})

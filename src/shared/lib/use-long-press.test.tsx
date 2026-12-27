import { expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { useLongPress } from './use-long-press'

function Rows({ onHold, onOther }: { onHold: () => void; onOther: () => void }) {
  const press = useLongPress({ onLongPress: onHold }, { delay: 20 })
  return (
    <>
      <button type="button" {...press}>
        Held
      </button>
      <button type="button" onClick={onOther}>
        Other
      </button>
    </>
  )
}

const send = (element: Element, type: string) =>
  element.dispatchEvent(
    type === 'click'
      ? new MouseEvent(type, { bubbles: true, cancelable: true, detail: 1 })
      : new PointerEvent(type, { bubbles: true, cancelable: true }),
  )

async function held() {
  const onHold = vi.fn()
  const onOther = vi.fn()
  const screen = await render(<Rows onHold={onHold} onOther={onOther} />)
  const row = screen.getByRole('button', { name: 'Held' }).element()
  const other = screen.getByRole('button', { name: 'Other' }).element()
  send(row, 'pointerdown')
  await vi.waitFor(() => expect(onHold).toHaveBeenCalledOnce())
  return { other, onOther }
}

it('swallows the lift after a long press, whatever has moved under the finger', async () => {
  const { other, onOther } = await held()
  send(other, 'pointerup')
  send(other, 'click')
  expect(onOther).not.toHaveBeenCalled()
})

it('lets the next tap through, also when the lift made no click', async () => {
  const { other, onOther } = await held()
  send(other, 'pointerup')
  send(other, 'pointerdown')
  send(other, 'pointerup')
  send(other, 'click')
  expect(onOther).toHaveBeenCalledOnce()
})

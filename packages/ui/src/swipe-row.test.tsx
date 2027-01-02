import { Trash2 } from 'lucide-react'
import { afterEach, expect, test, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { REDUCED_MOTION } from './lib/use-media-query'
import { SwipeRow } from './SwipeRow'

afterEach(() => vi.restoreAllMocks())

test('a press that names no held button, as assistive tools send, still opens the row', async () => {
  const opened = vi.fn()
  const screen = await render(
    <SwipeRow
      trailing={[
        { id: 'delete', icon: Trash2, label: 'Delete', paint: 'sand', onAction: () => undefined },
      ]}
    >
      <button type="button" onClick={opened}>
        Silent Night
      </button>
    </SwipeRow>,
  )
  const row = screen.getByRole('button', { name: 'Silent Night' }).element()
  const press = { bubbles: true, cancelable: true, detail: 1, pointerId: 1, pointerType: 'mouse' }
  row.dispatchEvent(new PointerEvent('pointerdown', { ...press, buttons: 0 }))
  row.dispatchEvent(new PointerEvent('pointerup', { ...press, buttons: 0 }))
  row.dispatchEvent(new PointerEvent('click', press))
  expect(opened).toHaveBeenCalledOnce()
})

const nextFrame = () => new Promise((done) => requestAnimationFrame(done))

test('a row caught while it springs stays under the finger', async () => {
  const real = window.matchMedia.bind(window)
  vi.spyOn(window, 'matchMedia').mockImplementation((query) =>
    real(query === REDUCED_MOTION ? 'not all' : query),
  )
  const screen = await render(
    <SwipeRow
      trailing={[
        { id: 'delete', icon: Trash2, label: 'Delete', paint: 'red', onAction: () => undefined },
      ]}
    >
      <button type="button">Silent Night</button>
    </SwipeRow>,
  )
  const row = screen.getByRole('button', { name: 'Silent Night' }).element()
  const at = () => row.getBoundingClientRect().left
  const touch = (type: string, clientX: number) =>
    row.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        cancelable: true,
        pointerId: 1,
        pointerType: 'touch',
        isPrimary: true,
        buttons: type === 'pointerup' ? 0 : 1,
        clientX,
        clientY: 10,
      }),
    )
  const slide = async (from: number, to: number) => {
    touch('pointerdown', from)
    for (let x = from - 10; x >= to; x -= 10) {
      touch('pointermove', x)
      await nextFrame()
    }
  }
  await slide(300, 200)
  touch('pointerup', 200)
  await nextFrame()
  await slide(300, 280)
  const caught = at()
  for (let frame = 0; frame < 20; frame++) await nextFrame()
  expect(at()).toBeCloseTo(caught, 0)
})

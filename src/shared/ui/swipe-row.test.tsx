import { Trash2 } from 'lucide-react'
import { expect, test, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { SwipeRow } from './SwipeRow'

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

import { DndContext, useDraggable } from '@dnd-kit/core'
import { expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { ShortcutsProvider, useShortcuts } from './shortcuts'
import { useDragSensors } from './use-drag-sensors'

function Row() {
  const { setNodeRef, listeners } = useDraggable({ id: 'row' })
  return (
    <div ref={setNodeRef} {...listeners}>
      Minuet
    </div>
  )
}

function List({ leave, putBack }: { leave: () => void; putBack: () => void }) {
  const sensors = useDragSensors()
  useShortcuts('List', [{ label: 'Leave', combo: { key: 'Escape' }, run: leave }])
  return (
    <DndContext sensors={sensors} onDragCancel={putBack}>
      <Row />
    </DndContext>
  )
}

const mouse = (type: string, on: EventTarget, clientY: number) =>
  on.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, button: 0, clientY }))

it('puts a dragged row back with Escape and leaves nothing else', async () => {
  const leave = vi.fn()
  const putBack = vi.fn()
  await render(
    <ShortcutsProvider>
      <List leave={leave} putBack={putBack} />
    </ShortcutsProvider>,
  )
  const row = page.getByText('Minuet').element()
  mouse('mousedown', row, 10)
  mouse('mousemove', document, 30)
  mouse('mousemove', document, 50)
  await new Promise((done) => requestAnimationFrame(done))
  await userEvent.keyboard('{Escape}')
  await expect.poll(() => putBack.mock.calls.length).toBe(1)
  expect(leave).not.toHaveBeenCalled()
  mouse('mouseup', document, 50)
  await userEvent.keyboard('{Escape}')
  expect(leave).toHaveBeenCalledOnce()
})

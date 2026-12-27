import { closestCenter, DndContext, useDraggable } from '@dnd-kit/core'
import { SortableContext, useSortable } from '@dnd-kit/sortable'
import type { ReactNode } from 'react'
import { expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { elementIn } from './elements'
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

const isFolder = (id: string | number) => String(id).startsWith('folder')

function Sortable({ id, children }: { id: string; children?: ReactNode }) {
  const { setNodeRef, setActivatorNodeRef, listeners } = useSortable({ id })
  return (
    <div ref={setNodeRef}>
      <button ref={setActivatorNodeRef} {...listeners}>
        {id}
      </button>
      {children}
    </div>
  )
}

function Folders({ over }: { over: (id: string) => void }) {
  const sensors = useDragSensors({ lands: (active, onto) => isFolder(active) === isFolder(onto) })
  return (
    <DndContext
      sensors={sensors}
      collisionDetection={(args) =>
        closestCenter({
          ...args,
          droppableContainers: args.droppableContainers.filter((each) => isFolder(each.id)),
        })
      }
      onDragOver={(event) => over(String(event.over?.id))}
    >
      <SortableContext items={['folder 1', 'folder 2']}>
        {['folder 1', 'folder 2'].map((folder) => (
          <Sortable key={folder} id={folder}>
            {['a', 'b', 'c', 'd'].map((row) => (
              <Sortable key={row} id={`${row} in ${folder}`} />
            ))}
          </Sortable>
        ))}
      </SortableContext>
    </DndContext>
  )
}

it('moves a folder past its own rows with one press of an arrow', async () => {
  const over = vi.fn()
  await render(<Folders over={over} />)
  elementIn(document, 'button', HTMLElement)?.focus()
  await userEvent.keyboard(' ')
  await new Promise((done) => setTimeout(done, 100))
  await userEvent.keyboard('{ArrowDown}')
  await expect.poll(() => over.mock.lastCall).toEqual(['folder 2'])
})

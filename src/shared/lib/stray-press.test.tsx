import { useState } from 'react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { Dialog, DialogContent, DialogTitle } from '@/shared/ui/primitives/dialog'
import '@/styles/index.css'
import { dropStrayPresses } from './stray-press'

let stop = () => {}
beforeEach(() => {
  stop = dropStrayPresses(window)
})
afterEach(() => stop())

function Folders({ onOpen }: { onOpen: () => void }) {
  const [open, setOpen] = useState(true)
  return (
    <>
      <button className="fixed inset-0" onClick={onOpen}>
        Alternative pop
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent showCloseButton={false}>
          <DialogTitle>New folder</DialogTitle>
          <button onClick={() => setOpen(false)}>Create</button>
        </DialogContent>
      </Dialog>
    </>
  )
}

it('keeps the second press of a double click from what lay under the window', async () => {
  const opened = vi.fn()
  await render(<Folders onOpen={opened} />)
  await userEvent.dblClick(page.getByRole('button', { name: 'Create' }), { delay: 40 })
  await expect.poll(() => page.getByRole('dialog').elements().length).toBe(0)
  expect(opened).not.toHaveBeenCalled()
  await new Promise((done) => setTimeout(done, 500))
  await page.getByRole('button', { name: 'Alternative pop' }).click()
  expect(opened).toHaveBeenCalledOnce()
})

it('lets quick presses on one button through, though it is drawn anew each time', async () => {
  const pressed = vi.fn()
  function Next() {
    const [card, setCard] = useState(1)
    return (
      <button
        key={card}
        onClick={() => {
          pressed()
          setCard(card + 1)
        }}
      >
        Next
      </button>
    )
  }
  await render(<Next />)
  await userEvent.dblClick(page.getByRole('button', { name: 'Next' }), { delay: 40 })
  expect(pressed).toHaveBeenCalledTimes(2)
})

it('goes by the browser’s own count when the double click is a slow one', async () => {
  const under = vi.fn()
  await render(
    <>
      <button data-closed>Create</button>
      <button onClick={under}>Alternative pop</button>
    </>,
  )
  const press = (name: string, detail: number) => {
    const at = { bubbles: true, clientX: 50, clientY: 50, detail }
    const button = page.getByRole('button', { name }).element()
    button.dispatchEvent(new PointerEvent('pointerdown', at))
    button.dispatchEvent(new MouseEvent('mousedown', at))
    button.dispatchEvent(new MouseEvent('click', at))
  }
  press('Create', 1)
  await new Promise((done) => setTimeout(done, 450))
  press('Alternative pop', 2)
  expect(under).not.toHaveBeenCalled()
  press('Alternative pop', 1)
  press('Create', 1)
  await new Promise((done) => setTimeout(done, 450))
  press('Alternative pop', 1)
  expect(under).toHaveBeenCalled()
})

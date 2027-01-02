import { useState } from 'react'
import { expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import { Dialog } from '../Dialog'
import { ScoreText } from './ScoreText'

await allLocalesReady()

function Page() {
  const [open, setOpen] = useState(false)
  return (
    <main
      onKeyDown={(event) => {
        if (event.key === 'F2') setOpen(true)
      }}
    >
      <ScoreText look="title" text="Arabesque" onCommit={vi.fn()} />
      <Dialog open={open} onOpenChange={setOpen} title="Map pitches">
        <input aria-label="Pitch" />
      </Dialog>
    </main>
  )
}

it('keeps the focus on the heading, not in the title to type in, when a window closes', async () => {
  await render(<Page />)
  const heading = page.getByRole('heading', { name: 'Arabesque' })
  await expect.element(heading).toHaveFocus()
  await userEvent.keyboard('{F2}')
  await expect.element(page.getByRole('dialog')).toBeVisible()
  await userEvent.keyboard('{Escape}')
  await expect.element(page.getByRole('dialog')).not.toBeInTheDocument()
  await expect.element(heading).toHaveFocus()
})

it.each([
  ['a title that is needed', true, 'Arabesque', []],
  ['a credit that may go', false, '', [['']]],
])('leaves %s as it should when its text is cleared', async (_, required, shown, committed) => {
  const onCommit = vi.fn()
  await render(<ScoreText look="credit" text="Arabesque" required={required} onCommit={onCommit} />)
  const field = page.getByRole('textbox')
  await userEvent.clear(field)
  await userEvent.keyboard('{Enter}')
  await expect.element(field).toHaveTextContent(shown)
  expect(onCommit.mock.calls).toEqual(committed)
})

it('leaves a title of two lines as it is when nothing was typed', async () => {
  const onCommit = vi.fn()
  await render(<ScoreText look="credit" text={'Sonata\nNo. 1  in C'} onCommit={onCommit} />)
  await userEvent.click(page.getByRole('textbox'))
  await userEvent.keyboard('{Enter}')
  expect(onCommit).not.toHaveBeenCalled()
})

it('takes away what was typed past the longest title', async () => {
  const onCommit = vi.fn()
  await render(<ScoreText look="title" text="Arabesque" max={9} onCommit={onCommit} />)
  const field = page.getByRole('textbox')
  await userEvent.fill(field, 'Arabesques')
  await userEvent.keyboard('{Enter}')
  await expect.poll(() => field.element().textContent).toBe('Arabesque')
  expect(onCommit).not.toHaveBeenCalled()
})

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

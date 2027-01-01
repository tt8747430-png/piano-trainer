import { useState } from 'react'
import { expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { Sheet } from './Sheet'
import { useSheetDraft } from './sheet-draft'

await allLocalesReady()

function Draft({ keep }: { keep: () => void }) {
  useSheetDraft(keep)
  return <p>A draft</p>
}

function Editing({ keep }: { keep: () => void }) {
  const [open, setOpen] = useState(true)
  const [drafting, setDrafting] = useState(true)
  return (
    <Sheet open={open} onOpenChange={setOpen} title="Details">
      {drafting ? <Draft keep={keep} /> : null}
      <button onClick={() => setDrafting(false)}>Drop the draft</button>
    </Sheet>
  )
}

const done = () => page.getByRole('button', { name: 'Done' }).click()

it('keeps what is typed when the sheet is done', async () => {
  const keep = vi.fn()
  await render(<Editing keep={keep} />)
  await done()
  expect(keep).toHaveBeenCalledOnce()
})

it('keeps nothing from a field that has left the sheet', async () => {
  const keep = vi.fn()
  await render(<Editing keep={keep} />)
  await page.getByRole('button', { name: 'Drop the draft' }).click()
  await expect.element(page.getByText('A draft')).not.toBeInTheDocument()
  await done()
  expect(keep).not.toHaveBeenCalled()
})

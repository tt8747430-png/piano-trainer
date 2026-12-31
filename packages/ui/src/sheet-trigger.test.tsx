import { useState } from 'react'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { Sheet } from './Sheet'

it('keeps the look its row gives it when it opens a panel', async () => {
  await render(
    <Sheet laptop="popover" title="Keys" button={<button className="row-look">Keys</button>} />,
  )
  await expect.element(page.getByRole('button', { name: 'Keys' })).toHaveClass('row-look')
})

it('closes on a second press of the button outside it that opened it', async () => {
  await page.viewport(1280, 800)
  function Tempo() {
    const [open, setOpen] = useState(false)
    return (
      <>
        <button onClick={() => setOpen(true)}>72 BPM</button>
        <Sheet laptop="popover" title="Tempo" open={open} onOpenChange={setOpen}>
          <p>Slower</p>
        </Sheet>
      </>
    )
  }
  await render(<Tempo />)
  const button = page.getByText('72 BPM')
  const sheet = page.getByRole('dialog', { name: 'Tempo' })
  await button.click()
  await expect.element(sheet).toBeVisible()
  await button.click()
  await expect.element(sheet).not.toBeInTheDocument()
  await button.click()
  await expect.element(sheet).toBeVisible()
})

import { useState } from 'react'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { Sheet, SheetContent } from './Sheet'

await allLocalesReady()

function TwoPages() {
  const [inner, setInner] = useState(false)
  return (
    <Sheet open onOpenChange={() => {}}>
      <SheetContent
        title={inner ? 'Audio' : 'Options'}
        back={inner ? <button onClick={() => setInner(false)}>Back</button> : undefined}
      >
        <p>{inner ? 'Top of Audio' : 'Top of Options'}</p>
        <div style={{ height: 1500 }} />
        {inner ? null : <button onClick={() => setInner(true)}>Open Audio</button>}
        <div style={{ height: 200 }} />
      </SheetContent>
    </Sheet>
  )
}

it('opens an inner page at its top and goes back to where the first page was', async () => {
  await render(<TwoPages />)
  const open = page.getByRole('button', { name: 'Open Audio' })
  open.element().scrollIntoView({ block: 'center' })
  await expect.element(open).toBeInViewport()
  await open.click()
  await expect.element(page.getByText('Top of Audio')).toBeInViewport()
  await page.getByRole('button', { name: 'Back' }).click()
  await expect.element(open).toBeInViewport()
})

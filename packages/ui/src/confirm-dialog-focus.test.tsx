import { useState } from 'react'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { ConfirmDialog } from './ConfirmDialog'

await allLocalesReady()

function Notifications() {
  const [asking, setAsking] = useState(false)
  const [any, setAny] = useState(true)
  return (
    <main>
      <h1 tabIndex={-1}>Notifications</h1>
      {any ? <button onClick={() => setAsking(true)}>Clear</button> : null}
      <ConfirmDialog
        open={asking}
        onOpenChange={setAsking}
        title="Clear all notifications?"
        body="They will be gone."
        action="Clear all"
        onConfirm={() => setAny(false)}
      />
    </main>
  )
}

it('gives the focus to the title when the confirmed button is gone', async () => {
  await render(<Notifications />)
  await page.getByRole('button', { name: 'Clear', exact: true }).click()
  await page.getByRole('button', { name: 'Clear all' }).click()
  await expect.element(page.getByRole('heading', { name: 'Notifications' })).toHaveFocus()
})

it('asks with the focus on Cancel', async () => {
  await render(<Notifications />)
  await page.getByRole('button', { name: 'Clear', exact: true }).click()
  await expect.element(page.getByRole('button', { name: 'Cancel' })).toHaveFocus()
})

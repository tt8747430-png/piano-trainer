import { useState } from 'react'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { confirm } from './ask'
import { AskHost } from './AskHost'

await allLocalesReady()

function Notifications() {
  const [any, setAny] = useState(true)
  const clear = async () => {
    const yes = await confirm({
      title: 'Clear all notifications?',
      body: 'They will be gone.',
      action: 'Clear all',
    })
    if (yes) setAny(false)
  }
  return (
    <main>
      <h1 tabIndex={-1}>Notifications</h1>
      {any ? <button onClick={() => void clear()}>Clear</button> : null}
      <AskHost />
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

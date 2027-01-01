import { useState } from 'react'
import { expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { PlayerSettingsSheet } from './PlayerSettingsSheet'

await allLocalesReady()

function Settings() {
  const [shown, setShown] = useState('main')
  return (
    <PlayerSettingsSheet
      page={shown}
      onPage={setShown}
      inner={
        shown === 'main'
          ? null
          : { title: 'Left hand', content: <p>Figures</p>, onBack: () => setShown('main') }
      }
    >
      <button type="button" onClick={() => setShown('lh')}>
        Choose figure
      </button>
    </PlayerSettingsSheet>
  )
}

it('closes with the page it was on, and opens again on the first', async () => {
  await render(<Settings />)
  const opener = page.getByRole('button', { name: 'Player settings' })
  await opener.click()
  await page.getByRole('button', { name: 'Choose figure' }).click()
  const figures = page.getByText('Figures')
  await expect.element(figures).toBeVisible()
  const drawn: boolean[] = []
  const sheet = page.getByRole('dialog').element()
  const watching = new MutationObserver(() => {
    if (sheet.isConnected) drawn.push(sheet.textContent.includes('Figures'))
  })
  watching.observe(document.body, { attributes: true, childList: true, subtree: true })
  await userEvent.keyboard('{Escape}')
  await expect.element(figures).not.toBeInTheDocument()
  watching.disconnect()
  expect(drawn).not.toContain(false)
  await opener.click()
  await expect.element(page.getByRole('button', { name: 'Choose figure' })).toBeVisible()
})

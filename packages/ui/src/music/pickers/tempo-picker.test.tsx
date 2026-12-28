import { useState } from 'react'
import { expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { TempoPicker } from './TempoPicker'

await allLocalesReady()

it('keeps a typed or stepped tempo between its ends', async () => {
  function Held() {
    const [value, setValue] = useState({ mark: 120 })
    return <TempoPicker value={value} low={20} high={300} onChange={setValue} />
  }
  await render(<Held />)
  const number = page.getByRole('textbox', { name: 'Tempo' })
  await number.fill('295')
  await userEvent.keyboard('{Enter}')
  await page.getByRole('button', { name: 'Faster by 10' }).click()
  await expect.element(number).toHaveValue('300')
  await expect
    .element(page.getByRole('button', { name: 'Faster by 1', exact: true }))
    .toBeDisabled()
  await number.fill('5')
  await userEvent.keyboard('{Tab}')
  await expect.element(number).toHaveValue('20')
})

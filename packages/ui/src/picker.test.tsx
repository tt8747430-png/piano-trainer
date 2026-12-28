import { expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { Picker } from './Picker'

await allLocalesReady()

const WHY = 'This song has one staff'

it('keeps an option that can’t be chosen in the list and says why under it', async () => {
  const onChange = vi.fn<(value: string) => void>()
  await render(
    <Picker
      label="Hands"
      value="right"
      options={[
        { value: 'right', label: 'Right hand' },
        { value: 'left', label: 'Left hand', reason: WHY },
      ]}
      onChange={onChange}
    />,
  )
  await page.getByRole('button', { name: 'Hands: Right hand' }).click()
  const off = page.getByRole('option', { name: 'Left hand' })
  await expect.element(off).toHaveAccessibleDescription(WHY)
  await expect.element(page.getByText(WHY)).toBeVisible()
  await off.click({ force: true })
  expect(onChange).not.toHaveBeenCalled()
})

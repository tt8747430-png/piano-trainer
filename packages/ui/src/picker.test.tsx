import { expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { Button } from './Button'
import { Picker } from './Picker'
import { Toolbar } from './Toolbar'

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

it('is as tall in a bar as the buttons beside it', async () => {
  await page.viewport(1300, 800)
  await render(
    <Toolbar label="Bar">
      <Button tone="ghost">Done</Button>
      <Picker
        look="bare"
        label="Staff"
        value="upper"
        options={[{ value: 'upper', label: 'Upper' }]}
        onChange={() => undefined}
      />
    </Toolbar>,
  )
  const height = (name: RegExp) =>
    page.getByRole('button', { name }).element().getBoundingClientRect().height
  expect(height(/Staff/)).toBe(height(/Done/))
})

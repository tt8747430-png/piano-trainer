import { expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import '@/styles/index.css'
import { Checkbox } from './Checkbox'

it('stays as it is and says why when it has a reason', async () => {
  const change = vi.fn()
  await render(
    <Checkbox
      aria-label="Voice 1"
      checked
      reason="One voice always shows."
      onCheckedChange={change}
    />,
  )
  const box = page.getByRole('checkbox', { name: 'Voice 1' })
  await expect.element(box).toHaveAccessibleDescription('One voice always shows.')
  await expect.element(box).toHaveAttribute('aria-disabled', 'true')
  await box.click({ force: true })
  expect(change).not.toHaveBeenCalled()
})

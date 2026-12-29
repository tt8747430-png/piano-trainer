import { expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import { BLOCK_PRESETS } from '@/shared/lib/style'
import '@/styles/index.css'
import { StyleEditor } from './StyleEditor'

await allLocalesReady()

const chosen = () =>
  page
    .getByRole('radio', { checked: true })
    .elements()
    .map((each) => each.getAttribute('aria-label') ?? each.textContent.trim())

it('shows a block without a style as having none, and gives it the plain one when asked', async () => {
  const onChange = vi.fn()
  await render(<StyleEditor value={null} onChange={onChange} />)
  const none = page.getByRole('radio', { name: 'No style' })
  await expect.element(none).toBeChecked()
  expect(chosen()).toHaveLength(1)
  await userEvent.click(page.getByRole('radio', { name: 'Plain' }))
  expect(onChange).toHaveBeenLastCalledWith(BLOCK_PRESETS.plain)
})

it('takes the style off a block', async () => {
  const onChange = vi.fn()
  await render(<StyleEditor value={BLOCK_PRESETS.night} onChange={onChange} />)
  await userEvent.click(page.getByRole('radio', { name: 'No style' }))
  expect(onChange).toHaveBeenLastCalledWith(null)
})

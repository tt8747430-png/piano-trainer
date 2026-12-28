import { expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { TimeSignaturePicker, type WrittenTime } from './TimeSignaturePicker'

await allLocalesReady()

const WRITTEN: WrittenTime = { meter: '4/4', symbol: false, hidden: false, pickup: 1 }

it('writes a tile at once and keeps the pickup', async () => {
  const onChange = vi.fn()
  await render(<TimeSignaturePicker value={WRITTEN} onChange={onChange} />)
  await page.getByRole('button', { name: '3/4', exact: true }).click()
  expect(onChange).toHaveBeenCalledExactlyOnceWith({
    meter: '3/4',
    symbol: false,
    hidden: false,
    pickup: 1,
  })
})

it('writes what was customised once, on Apply', async () => {
  const onChange = vi.fn()
  await render(<TimeSignaturePicker value={WRITTEN} onChange={onChange} />)
  await page.getByRole('button', { name: 'Customise' }).click()
  const apply = page.getByRole('button', { name: 'Apply' })
  await expect.element(apply).toBeDisabled()
  await page.getByRole('switch', { name: 'Senza misura' }).click()
  expect(onChange).not.toHaveBeenCalled()
  await apply.click()
  expect(onChange).toHaveBeenCalledExactlyOnceWith({ ...WRITTEN, hidden: true })
  await expect.element(page.getByRole('dialog')).not.toBeInTheDocument()
})

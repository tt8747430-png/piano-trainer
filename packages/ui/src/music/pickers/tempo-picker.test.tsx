import { useState } from 'react'
import { expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { TempoPicker, type TempoValue } from './TempoPicker'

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
  await expect.element(page.getByRole('slider')).toHaveValue('295')
  await page.getByRole('button', { name: 'Faster by 10' }).click()
  await expect.element(number).toHaveValue('300')
  await expect
    .element(page.getByRole('button', { name: 'Faster by 1', exact: true }))
    .toBeDisabled()
  await number.fill('5')
  await userEvent.keyboard('{Tab}')
  await expect.element(number).toHaveValue('20')
})

it('runs on while a step is held, stops when let go, and steps once for a press', async () => {
  function Held() {
    const [value, setValue] = useState({ mark: 120 })
    return <TempoPicker value={value} low={20} high={300} onChange={setValue} />
  }
  await render(<Held />)
  const number = page.getByRole('textbox', { name: 'Tempo' })
  const faster = page.getByRole('button', { name: 'Faster by 1', exact: true })
  const shown = () => Number(number.element().getAttribute('value'))
  await faster.click()
  await expect.element(number).toHaveValue('121')
  await faster.click({ delay: 900 })
  await expect.poll(shown).toBeGreaterThan(123)
  const letGoAt = shown()
  await new Promise((resolve) => setTimeout(resolve, 300))
  expect(shown()).toBe(letGoAt)
})

it('keeps the end of a range above the tempo, and drops it at the top', async () => {
  const onChange = vi.fn<(value: TempoValue) => void>()
  function Held() {
    const [value, setValue] = useState<TempoValue>({ mark: 110, unit: '4', upTo: 112 })
    return (
      <TempoPicker
        value={value}
        low={20}
        high={300}
        onChange={(next) => {
          onChange(next)
          setValue(next)
        }}
      />
    )
  }
  await render(<Held />)
  await page.getByRole('button', { name: 'Faster by 10' }).click()
  expect(onChange).toHaveBeenLastCalledWith({ mark: 120, unit: '4', upTo: 121 })
  const number = page.getByRole('textbox', { name: 'Tempo', exact: true })
  await number.fill('300')
  await userEvent.keyboard('{Tab}')
  await vi.waitFor(() =>
    expect(onChange).toHaveBeenLastCalledWith({ mark: 300, unit: '4', upTo: null }),
  )
})

it('keeps the tempo between the ends of a newly chosen beat', async () => {
  const onChange = vi.fn<(value: TempoValue) => void>()
  await render(
    <TempoPicker
      value={{ mark: 120, unit: '4', upTo: 130 }}
      low={20}
      high={300}
      beats={[
        { unit: '4', low: 20, high: 300 },
        { unit: '2', low: 10, high: 100 },
      ]}
      onChange={onChange}
    />,
  )
  await page.getByRole('radio', { name: 'half', exact: false }).click()
  expect(onChange).toHaveBeenLastCalledWith({ mark: 100, unit: '2', upTo: null })
})

import '@/styles/index.css'
import { expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import '@/shared/i18n'
import type { RunStep } from './mistake-bars'
import { RunBars } from './RunBars'

const STEPS: readonly RunStep[] = ['clean', 'clean', 'slip', 'pause', 'clean', 'clean']

it('loops four bars at a time, the last ones by themselves', async () => {
  const onLoop = vi.fn()
  await render(<RunBars steps={STEPS} pickup={false} onLoop={onLoop} />)
  await page.getByRole('button', { name: /bars 1–4/ }).click()
  expect(onLoop).toHaveBeenLastCalledWith({ first: 0, last: 3 })
  await page.getByRole('button', { name: /bars 5–6/ }).click()
  expect(onLoop).toHaveBeenLastCalledWith({ first: 4, last: 5 })
})

it('puts a pickup with the first four bars', async () => {
  const onLoop = vi.fn()
  await render(<RunBars steps={STEPS} pickup onLoop={onLoop} />)
  await page.getByRole('button', { name: /bars 5\./ }).click()
  expect(onLoop).toHaveBeenLastCalledWith({ first: 5, last: 5 })
})

it('leaves out four bars that were not played, and marks a single one as neither right nor wrong', async () => {
  const steps = ['unplayed', 'unplayed', 'unplayed', 'unplayed', 'unplayed', 'clean'] as const
  await render(<RunBars steps={steps} pickup={false} onLoop={vi.fn()} />)
  const [only, more] = page.getByRole('button').elements()
  expect(more).toBeUndefined()
  expect(only?.textContent).toBe('Bars 5–6–✓')
})

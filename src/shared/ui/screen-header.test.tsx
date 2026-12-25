import { afterEach, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { ScreenHeader } from './ScreenHeader'

await allLocalesReady()

const { innerWidth, innerHeight } = window

afterEach(async () => {
  scrollTo(0, 0)
  await page.viewport(innerWidth, innerHeight)
})

function Screen({ height }: { height: number }) {
  return (
    <main>
      <ScreenHeader title="Intervals" />
      <div style={{ height }} />
    </main>
  )
}

const opacity = () =>
  Number(getComputedStyle(page.getByRole('heading', { name: 'Intervals' }).element()).opacity)

it('gives the page its title back when a scrolled page becomes short', async () => {
  await page.viewport(402, 700)
  const screen = await render(<Screen height={2000} />)
  expect(opacity()).toBe(1)

  scrollTo(0, 300)
  await expect.poll(opacity).toBe(0)

  await screen.rerender(<Screen height={100} />)
  await expect.poll(opacity).toBe(1)
})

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

const bar = () => {
  const header = document.querySelector('header')
  if (!header) throw new Error('The page has no bar')
  return header
}
const lined = () => getComputedStyle(bar()).borderBottomColor !== 'rgba(0, 0, 0, 0)'

it('keeps the title in a bar over the page while it scrolls, and lines it off', async () => {
  await page.viewport(402, 700)
  const screen = await render(<Screen height={2000} />)
  expect(lined()).toBe(false)

  scrollTo(0, 300)
  await expect.poll(lined).toBe(true)
  await expect.element(page.getByRole('heading', { name: 'Intervals' })).toBeInViewport()
  expect(bar().getBoundingClientRect().width).toBeGreaterThanOrEqual(402)

  await screen.rerender(<Screen height={100} />)
  await expect.poll(lined).toBe(false)
})

it.each([375, 360, 320])(
  'never sets a page title larger on a phone %i wide than on a wider one',
  async (width) => {
    await page.viewport(402, 874)
    await render(
      <ScreenHeader
        titleStyle="large"
        title="Progressions"
        back={<button type="button">Back</button>}
      />,
    )
    const size = () => {
      const title = page.getByRole('heading', { name: 'Progressions' }).element()
      return parseFloat(getComputedStyle(title).fontSize)
    }
    const wide = size()
    await page.viewport(width, 780)
    expect(size()).toBeLessThanOrEqual(wide)
  },
)

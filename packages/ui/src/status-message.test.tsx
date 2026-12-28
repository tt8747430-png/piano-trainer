import { afterEach, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { StatusMessage } from './StatusMessage'
import { Button } from './Button'

await allLocalesReady()

const ROOM_BETWEEN_THE_BARS = 238
const { innerWidth, innerHeight } = window
afterEach(() => page.viewport(innerWidth, innerHeight))

it('fits between the top bar and the tab bar on a phone turned on its side', async () => {
  await page.viewport(844, 390)
  const { container } = await render(
    <StatusMessage look="screen" kind="missing" action={<Button>Songs</Button>} />,
  )
  await expect.element(page.getByRole('button', { name: 'Songs' })).toBeVisible()
  expect(container.getBoundingClientRect().height).toBeLessThanOrEqual(ROOM_BETWEEN_THE_BARS)
})

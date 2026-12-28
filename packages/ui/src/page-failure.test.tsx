import { afterEach, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { PageFailure } from './PageFailure'
import { Button } from '@piano/ui/primitives/button'

await allLocalesReady()

const ROOM_BETWEEN_THE_BARS = 238
const { innerWidth, innerHeight } = window
afterEach(() => page.viewport(innerWidth, innerHeight))

it('fits between the top bar and the tab bar on a phone turned on its side', async () => {
  await page.viewport(844, 390)
  const { container } = await render(
    <PageFailure kind="missing">
      <Button>Songs</Button>
    </PageFailure>,
  )
  await expect.element(page.getByRole('button', { name: 'Songs' })).toBeVisible()
  expect(container.getBoundingClientRect().height).toBeLessThanOrEqual(ROOM_BETWEEN_THE_BARS)
})

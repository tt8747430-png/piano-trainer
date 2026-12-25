import { afterEach, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady, i18n } from '@/shared/i18n'
import '@/styles/index.css'
import { RunTransport } from './RunTransport'

await allLocalesReady()

const nothing = () => undefined
const size = { width: window.innerWidth, height: window.innerHeight }
afterEach(() => page.viewport(size.width, size.height))

const boxOf = (name: string) => page.getByRole('button', { name }).element().getBoundingClientRect()

it('stands in a column beside the staff on a phone turned on its side', async () => {
  await i18n.changeLanguage('en')
  await page.viewport(844, 390)
  await render(
    <>
      <div data-slot="docked" />
      <main className="pr-floating">
        <p>Staff</p>
      </main>
      <RunTransport
        playing={false}
        tempo={72}
        onPlay={nothing}
        setupOpen={false}
        onSetupOpen={nothing}
      />
    </>,
  )
  await expect.element(page.getByRole('button', { name: 'Setup' })).toBeVisible()
  const play = boxOf('Play')
  expect(boxOf('Setup').bottom).toBeLessThanOrEqual(play.top)
  await expect
    .poll(() => page.getByText('Staff').element().getBoundingClientRect().right)
    .toBeLessThanOrEqual(play.left)
})

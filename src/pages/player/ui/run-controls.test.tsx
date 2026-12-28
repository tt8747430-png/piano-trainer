import { afterEach, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady, i18n } from '@/shared/i18n'
import '@/styles/index.css'
import { PageToolbarHost } from '@piano/ui'
import { RunControls } from './RunControls'

await allLocalesReady()

const nothing = () => undefined
const size = { width: window.innerWidth, height: window.innerHeight }
afterEach(() => page.viewport(size.width, size.height))

const boxOf = (name: string) => page.getByRole('button', { name }).element().getBoundingClientRect()

it('stands in a column beside the staff on a phone turned on its side', async () => {
  await i18n.changeLanguage('en')
  await page.viewport(844, 390)
  await render(
    <PageToolbarHost>
      <div data-slot="screen-footer" />
      <main className="pr-page-toolbar">
        <p>Staff</p>
      </main>
      <RunControls
        playing={false}
        tempo={72}
        onStart={nothing}
        onStop={nothing}
        setupOpen={false}
        onSetupOpen={nothing}
      >
        <p>Tempo</p>
      </RunControls>
    </PageToolbarHost>,
  )
  await expect.element(page.getByRole('button', { name: 'Setup' })).toBeVisible()
  const play = boxOf('Play')
  expect(boxOf('Setup').bottom).toBeLessThanOrEqual(play.top)
  await expect
    .poll(() => page.getByText('Staff').element().getBoundingClientRect().right)
    .toBeLessThanOrEqual(play.left)
})

it('stays between the title and the keys where a browser leaves little height', async () => {
  await i18n.changeLanguage('ru')
  await page.viewport(667, 325)
  const screen = await render(
    <PageToolbarHost>
      <RunControls
        playing={false}
        tempo={72}
        onStart={nothing}
        onStop={nothing}
        setupOpen={false}
        onSetupOpen={nothing}
      >
        <p>Tempo</p>
      </RunControls>
    </PageToolbarHost>,
  )
  await expect.element(screen.getByRole('toolbar')).toBeVisible()
  const bar = screen.getByRole('toolbar').element()
  const { top, bottom } = bar.getBoundingClientRect()
  expect(top).toBeGreaterThanOrEqual(0)
  expect(bottom).toBeLessThanOrEqual(325)
  for (const button of bar.querySelectorAll('button')) {
    expect(button.getBoundingClientRect().height).toBeGreaterThanOrEqual(44)
    expect(button.scrollWidth).toBeLessThanOrEqual(button.clientWidth)
  }
  await i18n.changeLanguage('en')
})

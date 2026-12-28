import { Repeat } from 'lucide-react'
import { afterEach, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { Toolbar } from './Toolbar'
import { PageToolbarHost } from './PageToolbarHost'
import { Button } from './Button'
import { PlayButton } from './PlayButton'
import { ScreenHeader } from './ScreenHeader'

await allLocalesReady()

const nothing = () => undefined
const { innerWidth, innerHeight } = window
afterEach(() => page.viewport(innerWidth, innerHeight))

const show = (at: 'page' | 'selection') =>
  render(
    <PageToolbarHost>
      <ScreenHeader title="Metronome" />
      <Toolbar at={at} label="Playback">
        <Button icon={Repeat}>Loop</Button>
        <PlayButton label="Start" playing={false} onPlay={nothing} />
      </Toolbar>
    </PageToolbarHost>,
  )

it('is docked to the bottom edge of a phone, as wide as the screen', async () => {
  await page.viewport(390, 844)
  await show('page')
  await expect.element(page.getByRole('button', { name: 'Start' })).toBeVisible()
  const bar = document.querySelector('[data-slot=page-toolbar-host]')?.getBoundingClientRect()
  expect([bar?.left, bar?.right, bar?.bottom]).toEqual([0, 390, 844])
})

it.each([
  ['page', true],
  ['selection', false],
] as const)('puts the actions of a %s in the heading on a laptop: %s', async (at, inside) => {
  await page.viewport(1280, 800)
  await show(at)
  const start = page.getByRole('button', { name: 'Start' })
  await expect.element(start).toBeVisible()
  expect(document.querySelector('header')?.contains(start.element())).toBe(inside)
})

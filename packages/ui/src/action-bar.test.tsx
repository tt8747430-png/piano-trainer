import { Repeat } from 'lucide-react'
import { afterEach, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { ActionBar } from './ActionBar'
import { ActionBarHost } from './ActionBarHost'
import { Button } from './Button'
import { PlayButton } from './PlayButton'
import { ScreenHeader } from './ScreenHeader'

await allLocalesReady()

const nothing = () => undefined
const { innerWidth, innerHeight } = window
afterEach(() => page.viewport(innerWidth, innerHeight))

const show = (purpose: 'page' | 'selection') =>
  render(
    <ActionBarHost>
      <ScreenHeader title="Metronome" />
      <ActionBar label="Playback" purpose={purpose}>
        <Button icon={Repeat}>Loop</Button>
        <PlayButton label="Start" playing={false} onPlay={nothing} />
      </ActionBar>
    </ActionBarHost>,
  )

it('is docked to the bottom edge of a phone, as wide as the screen', async () => {
  await page.viewport(390, 844)
  await show('page')
  await expect.element(page.getByRole('button', { name: 'Start' })).toBeVisible()
  const bar = document.querySelector('[data-slot=action-bar-host]')?.getBoundingClientRect()
  expect([bar?.left, bar?.right, bar?.bottom]).toEqual([0, 390, 844])
})

it.each([
  ['page', true],
  ['selection', false],
] as const)('puts the actions of a %s in the heading on a laptop: %s', async (purpose, inside) => {
  await page.viewport(1280, 800)
  await show(purpose)
  const start = page.getByRole('button', { name: 'Start' })
  await expect.element(start).toBeVisible()
  expect(document.querySelector('header')?.contains(start.element())).toBe(inside)
})

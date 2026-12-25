import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { LessonBlock } from './LessonBlock'

await allLocalesReady()

it('keeps a marked word on the line of its step', async () => {
  await render(
    <LessonBlock
      block={{ kind: 'steps', steps: [{ en: 'Sit **tall** now.', ru: 'Сядьте **прямо**.' }] }}
    />,
  )
  const word = page.getByText('tall', { exact: true })
  await expect.element(word).toBeVisible()
  const step = page.getByRole('listitem').element()
  const line = Number.parseFloat(getComputedStyle(step).lineHeight)
  expect(step.getBoundingClientRect().height).toBeLessThan(line * 1.5)
})

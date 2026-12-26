import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import '@/styles/index.css'
import { HoverTips } from './HoverTips'

const open = () =>
  render(
    <>
      <HoverTips />
      <button type="button" aria-label="Reorder" className="pointer-events-none size-11" />
    </>,
  )

const over = (buttons: number) =>
  page
    .getByRole('button', { name: 'Reorder' })
    .element()
    .dispatchEvent(
      new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse', buttons }),
    )

const rests = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

it('names a button soon after the pointer rests on it', async () => {
  await open()
  over(0)
  await rests(250)
  expect(page.getByRole('tooltip').query()?.textContent).toBe('Reorder')
})

it('stays away while something is dragged', async () => {
  await open()
  over(1)
  await rests(700)
  expect(page.getByRole('tooltip').query()).toBeNull()
})

import { afterEach, beforeEach, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import '@/styles/index.css'
import { startFocusRing } from './focus-ring'

let stop: () => void
beforeEach(() => {
  stop = startFocusRing()
})
afterEach(() => stop())

const ringOf = (element: Element) => {
  const { outlineStyle, outlineColor } = getComputedStyle(element)
  return outlineStyle !== 'none' && outlineColor !== 'rgba(0, 0, 0, 0)'
}

it('draws the ring for someone who moves by keyboard, never for a click', async () => {
  await render(
    <>
      <button type="button">One</button>
      <button type="button">Two</button>
    </>,
  )
  const one = page.getByRole('button', { name: 'One' })
  const two = page.getByRole('button', { name: 'Two' })
  await one.click()
  await userEvent.keyboard('{Meta>}{Shift>}4{/Shift}{/Meta}')
  one.element().blur()
  one.element().focus({ focusVisible: true })
  expect(ringOf(one.element())).toBe(false)
  await userEvent.tab()
  await expect.element(two).toHaveFocus()
  expect(ringOf(two.element())).toBe(true)
  await one.click()
  expect(ringOf(one.element())).toBe(false)
})

it('shows only the caret in text written straight on the page', async () => {
  await render(
    <>
      <button type="button">Back</button>
      <textarea aria-label="Title" defaultValue="Foundations" />
    </>,
  )
  const title = page.getByRole('textbox', { name: 'Title' })
  await title.click()
  expect(ringOf(title.element())).toBe(false)
  await page.getByRole('button', { name: 'Back' }).click()
  await userEvent.tab()
  await expect.element(title).toHaveFocus()
  expect(ringOf(title.element())).toBe(false)
})

import { afterEach, beforeEach, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import '@/styles/index.css'
import { DRAWS_RING_HOOK, POINTER_HOOK } from '@piano/ui/lib'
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

it('draws the ring in the ink of the ground around a control, and in the page ink on a card', async () => {
  const ink = { '--ring': 'rgb(1, 1, 1)', '--inverse-foreground': 'rgb(2, 2, 2)' }
  await render(
    <>
      <div className="bg-inverse">
        <button type="button">On the dark bar</button>
      </div>
      <div data-block-style="" style={{ '--block-text': 'rgb(3, 3, 3)' }}>
        <button type="button">On the block</button>
        <button type="button" className="bg-card">
          A tile
        </button>
        <div className="card">
          <button type="button">In a card</button>
        </div>
      </div>
    </>,
  )
  for (const [name, value] of Object.entries(ink))
    document.documentElement.style.setProperty(name, value)
  const seen: Record<string, string> = {}
  for (const name of ['On the dark bar', 'On the block', 'A tile', 'In a card']) {
    await userEvent.tab()
    const control = page.getByRole('button', { name })
    await expect.element(control).toHaveFocus()
    seen[name] = getComputedStyle(control.element()).outlineColor
  }
  for (const name of Object.keys(ink)) document.documentElement.style.removeProperty(name)
  expect(seen).toEqual({
    'On the dark bar': 'rgb(2, 2, 2)',
    'On the block': 'rgb(3, 3, 3)',
    'A tile': 'rgb(3, 3, 3)',
    'In a card': 'rgb(1, 1, 1)',
  })
})

it('hides the ring on the control alone, so a click leaves the rest of the page as it is', async () => {
  await render(
    <>
      <button type="button">One</button>
      <button type="button">Two</button>
    </>,
  )
  const one = page.getByRole('button', { name: 'One' })
  const two = page.getByRole('button', { name: 'Two' })
  await one.click()
  await two.click()
  const marked = [...document.querySelectorAll(POINTER_HOOK.any)]
  expect(marked).toEqual([two.element()])
  await userEvent.tab({ shift: true })
  expect(document.querySelector(POINTER_HOOK.any)).toBeNull()
  expect(ringOf(one.element())).toBe(true)
})

it('hides a ring drawn around the control by what holds it', async () => {
  await render(
    <div {...DRAWS_RING_HOOK.on()} data-testid="thumb" className="outline-2 outline-(--focus-ring)">
      <button type="button">Tempo</button>
    </div>,
  )
  const thumb = page.getByTestId('thumb')
  await userEvent.tab()
  expect(ringOf(thumb.element())).toBe(true)
  await page.getByRole('button', { name: 'Tempo' }).click()
  expect(ringOf(thumb.element())).toBe(false)
})

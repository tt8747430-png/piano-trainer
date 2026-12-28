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

it('stays away when the button already shows every word of it', async () => {
  await render(
    <>
      <HoverTips />
      <button type="button" title="Key: C">
        <span>Key</span>
        <span>C</span>
        <span className="sr-only">Key: C</span>
      </button>
      <button type="button" title="Tempo: 72">
        <span>72</span>
        <span className="sr-only">Tempo: 72</span>
      </button>
    </>,
  )
  const [key, tempo] = page.getByRole('button').elements()
  const rest = (button: Element | undefined) =>
    button?.dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse' }))
  rest(key)
  await rests(600)
  expect(page.getByRole('tooltip').query()).toBeNull()
  rest(tempo)
  await rests(600)
  expect(page.getByRole('tooltip').query()?.textContent).toBe('Tempo: 72')
})

it('forgets a reason once the button no longer has one', async () => {
  const button = (reason?: string) => (
    <>
      <HoverTips />
      <button type="button" title={reason}>
        Paste
      </button>
    </>
  )
  const screen = await render(button('Copy something first'))
  const paste = page.getByRole('button', { name: 'Paste' }).element()
  const pointer = (type: string) =>
    paste.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerType: 'mouse' }))
  pointer('pointerover')
  await rests(600)
  expect(page.getByRole('tooltip').query()?.textContent).toBe('Copy something first')
  await screen.rerender(button())
  pointer('pointerout')
  pointer('pointerover')
  await rests(600)
  expect(page.getByRole('tooltip').query()).toBeNull()
})

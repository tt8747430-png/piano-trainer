import { Suspense } from 'react'
import { expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import type { About } from '@/entities/lesson'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { RichTextEditor } from './RichTextEditor'

await allLocalesReady()

const both = (word: string) => ({ en: word, ru: word })
const ABOUT: About = ['One', 'Two', 'Three'].map((word) => ({ heading: both(word), blocks: [] }))

async function opened() {
  await render(
    <Suspense fallback={null}>
      <RichTextEditor initial={ABOUT} locale="en" label="About" onChange={() => {}} />
    </Suspense>,
  )
  const headings = page.getByRole('textbox', { name: 'About' }).getByRole('heading')
  const grip = page.getByRole('button', { name: /^(Drag|Move)/ }).first()
  const order = () => headings.elements().map((each) => each.textContent.trim())
  const place = (nth: number, down: number) => {
    const box = headings.nth(nth).element().getBoundingClientRect()
    return { clientX: box.left + 5, clientY: box.top + box.height * down }
  }
  return { headings, grip, order, place }
}

it.each([
  { end: 'pointerup', what: 'goes where it is let go', after: ['Two', 'Three', 'One'] },
  { end: 'pointercancel', what: 'stays when it is broken off', after: ['One', 'Two', 'Three'] },
])('a block dragged by a finger $what', async ({ end, after }) => {
  const { headings, grip, order, place } = await opened()
  await userEvent.click(headings.first())
  await expect.element(grip).toBeEnabled()
  const at = place(2, 0.8)
  const send = (type: string, where: { clientX: number; clientY: number }) =>
    grip
      .element()
      .dispatchEvent(
        new PointerEvent(type, { bubbles: true, pointerId: 7, pointerType: 'touch', ...where }),
      )
  send('pointerdown', { clientX: 5, clientY: 5 })
  send('pointermove', at)
  send(end, at)
  await expect.poll(order).toEqual(after)
})

it.each([
  { down: 0.2, after: ['Three', 'One', 'Two'] },
  { down: 0.8, after: ['One', 'Three', 'Two'] },
])('a block dropped by the mouse at $down of a line lands at $after', async ({ down, after }) => {
  const { headings, grip, order, place } = await opened()
  await userEvent.click(headings.last())
  await expect.element(grip).toBeEnabled()
  const dataTransfer = new DataTransfer()
  const send = (type: string, to: Element) =>
    to.dispatchEvent(
      new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer, ...place(0, down) }),
    )
  const over = headings.first().element()
  send('dragstart', grip.element())
  send('dragover', over)
  send('drop', over)
  send('dragend', grip.element())
  await expect.poll(order).toEqual(after)
})

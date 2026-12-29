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

it.each([
  { end: 'pointerup', what: 'goes where it is let go', order: ['Two', 'Three', 'One'] },
  { end: 'pointercancel', what: 'stays when it is broken off', order: ['One', 'Two', 'Three'] },
])('a block dragged by a finger $what', async ({ end, order }) => {
  await render(
    <Suspense fallback={null}>
      <RichTextEditor initial={ABOUT} locale="en" label="About" onChange={() => {}} />
    </Suspense>,
  )
  const headings = page.getByRole('textbox', { name: 'About' }).getByRole('heading')
  await userEvent.click(headings.first())
  const grip = page.getByRole('button', { name: /^(Drag|Move)/ }).first()
  await expect.element(grip).toBeEnabled()
  const last = headings.last().element().getBoundingClientRect()
  const send = (type: string, clientY: number) =>
    grip
      .element()
      .dispatchEvent(
        new PointerEvent(type, { bubbles: true, pointerId: 7, pointerType: 'touch', clientY }),
      )
  send('pointerdown', 10)
  send('pointermove', last.top + last.height / 2)
  send(end, last.top + last.height / 2)
  await expect.poll(() => headings.elements().map((each) => each.textContent.trim())).toEqual(order)
})

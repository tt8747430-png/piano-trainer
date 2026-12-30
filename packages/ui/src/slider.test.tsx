import { expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { elementIn } from '@piano/ui/lib'
import '@/styles/index.css'
import { Slider } from './Slider'

it('rings the thumb when the keyboard reaches it', async () => {
  const { container } = await render(
    <Slider label="Volume" value={50} onChange={() => undefined} />,
  )
  await userEvent.keyboard('{Tab}')
  await expect.element(page.getByRole('slider')).toHaveFocus()
  const thumb = elementIn(container, '[data-slot=slider-thumb]', HTMLElement)
  if (!thumb) throw new Error('no thumb')
  const { outlineStyle, outlineWidth, outlineColor } = getComputedStyle(thumb)
  expect([outlineStyle, outlineWidth]).toEqual(['solid', '2px'])
  expect(outlineColor).not.toBe('rgba(0, 0, 0, 0)')
})

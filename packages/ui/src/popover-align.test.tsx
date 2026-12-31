import { expect, it } from 'vitest'
import { alignBy } from './popover-align'

it.each([
  ['in the middle of the page', 500, 'center'],
  ['at its left edge, beside the side menu', 310, 'start'],
  ['at its right edge', 900, 'end'],
] as const)('hangs a wide popover from a button %s', (_, left, align) => {
  const main = document.createElement('main')
  main.style.cssText =
    'box-sizing:border-box;position:absolute;inset:0 auto auto 0;width:1000px;height:200px;padding:0 0 0 272px'
  const button = document.createElement('button')
  button.style.cssText = `position:absolute;left:${left}px;width:72px;height:40px`
  main.append(button)
  document.body.append(main)
  expect(alignBy(button, 328)).toBe(align)
  main.remove()
})

import { expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { elementIn } from './lib'
import { SearchBox } from './SearchBox'
import { Stepper } from './Stepper'
import { Field } from './Field'

await allLocalesReady()

const nothing = () => undefined
const DRAWN = /(?:^|, )(?!rgba\(0, 0, 0, 0\))[a-z]+\([^)]*\) 0px 0px 0px [1-9]/

it.each([
  ['a line of text', <Field label="Title" value="" onChange={nothing} />],
  ['several lines', <Field label="Note" rows={3} value="" onChange={nothing} />],
  ['a password', <Field label="Password" type="password" value="" onChange={nothing} />],
  ['a search', <SearchBox label="Search" value="" onChange={nothing} />],
  ['a number', <Stepper typed label="Bars" value={4} min={1} max={9} onChange={nothing} />],
])('draws one rounded edge around %s in focus', async (_, field) => {
  const { container } = await render(field)
  const input = elementIn(container, 'input:not([type=hidden]), textarea', HTMLElement)
  while (document.activeElement !== input) await userEvent.keyboard('{Tab}')
  const around = [input, input?.parentElement, input?.parentElement?.parentElement]
  const corners = around.flatMap((each) => {
    if (!each) return []
    const { boxShadow, outlineStyle, borderTopLeftRadius } = getComputedStyle(each)
    return outlineStyle !== 'none' || DRAWN.test(boxShadow) ? [borderTopLeftRadius] : []
  })
  expect(corners).toEqual([expect.not.stringMatching(/^0px$/)])
})

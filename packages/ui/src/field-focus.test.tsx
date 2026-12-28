import { expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { elementIn } from './lib'
import { SearchField } from './SearchField'
import { Stepper } from './Stepper'
import { TextField } from './TextField'

await allLocalesReady()

const nothing = () => undefined

it.each([
  ['a line of text', <TextField label="Title" value="" onChange={nothing} />],
  ['several lines', <TextField label="Note" rows={3} value="" onChange={nothing} />],
  ['a search', <SearchField label="Search" value="" onChange={nothing} />],
  ['a number', <Stepper typed label="Bars" value={4} min={1} max={9} onChange={nothing} />],
])('draws the focus ring around %s', async (_, field) => {
  const { container } = await render(field)
  const input = elementIn(container, 'input:not([type=hidden]), textarea', HTMLElement)
  while (document.activeElement !== input) await userEvent.keyboard('{Tab}')
  const around = [input, input?.parentElement, input?.parentElement?.parentElement]
  const rings = around.flatMap((each) => {
    const { outlineStyle, outlineWidth } = each ? getComputedStyle(each) : new CSSStyleDeclaration()
    return outlineStyle === 'solid' ? [outlineWidth] : []
  })
  expect(rings).toEqual(['3px'])
})

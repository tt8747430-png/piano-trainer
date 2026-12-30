import { afterEach, expect, it } from 'vitest'
import { cdp, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { Field } from './Field'
import { SearchBox } from './SearchBox'
import { Stepper } from './Stepper'

await allLocalesReady()

const forced = (value: string) =>
  cdp().send('Emulation.setEmulatedMedia', { features: [{ name: 'forced-colors', value }] })

afterEach(() => forced('none'))

const nothing = () => undefined

it.each([
  ['a line of text', <Field label="Title" value="" onChange={nothing} />],
  ['several lines', <Field label="Note" rows={3} value="" onChange={nothing} />],
  ['a password', <Field label="Password" type="password" value="" onChange={nothing} />],
  ['a search', <SearchBox label="Search" value="" onChange={nothing} />],
  ['a number', <Stepper label="Bars" value={4} min={1} max={9} onChange={nothing} />],
])('outlines %s in focus when the system forces its own colours', async (_, field) => {
  await forced('active')
  const { container } = await render(field)
  const typing = () => document.activeElement?.matches('input, textarea') === true
  while (!typing()) await userEvent.keyboard('{Tab}')
  const outlined = [...container.querySelectorAll('*')].filter((each) => {
    const { outlineStyle, outlineWidth } = getComputedStyle(each)
    return outlineStyle === 'solid' && outlineWidth === '2px'
  })
  expect(outlined).toHaveLength(1)
})

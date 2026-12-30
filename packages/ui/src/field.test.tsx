import { useState } from 'react'
import { expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { elementIn } from './lib'
import { Field } from './Field'

await allLocalesReady()

function Title() {
  const [title, setTitle] = useState('Hello')
  return <Field bare="title" label="Title" value={title} onChange={setTitle} />
}

const titleField = () => {
  const field = page.getByRole('textbox', { name: 'Title' })
  const element = field.element()
  if (!(element instanceof HTMLTextAreaElement)) throw new Error('no text area')
  return { field, element }
}

it('finishes text written on the page with Enter, and adds nothing to it', async () => {
  await render(<Title />)
  const { field, element } = titleField()
  element.focus()
  element.setSelectionRange(2, 2)
  await userEvent.keyboard('{Enter}')
  await expect.element(field).not.toHaveFocus()
  await expect.element(field).toHaveValue('Hello')
})

it('turns pasted line breaks into spaces and leaves the caret after them', async () => {
  await render(<Title />)
  const { field, element } = titleField()
  element.focus()
  element.setSelectionRange(2, 2)
  document.execCommand('insertText', false, 'a\nb')
  await expect.element(field).toHaveValue('Hea bllo')
  expect(element.selectionStart).toBe(5)
})

it('says once whether the password shows', async () => {
  await render(<Field label="Password" type="password" value="abc" onChange={() => undefined} />)
  await page.getByRole('button', { name: 'Show password' }).click()
  await expect
    .element(page.getByRole('button', { name: 'Hide password' }))
    .not.toHaveAttribute('aria-pressed')
})

it('opens a text of several lines with the caret after its words', async () => {
  const screen = await render(
    <Field label="Words" rows={4} value="Hot cross" onChange={() => {}} />,
  )
  const box = screen.getByRole('textbox', { name: 'Words' })
  box.element().focus()
  await expect.element(box).toHaveFocus()
  expect(box.element()).toHaveProperty('selectionStart', 9)
})

it('leaves the caret in place when the first letter is deleted', async () => {
  function Words() {
    const [words, setWords] = useState('Hot cross')
    return <Field label="Words" rows={4} value={words} onChange={setWords} />
  }
  const screen = await render(<Words />)
  const box = screen.getByRole('textbox', { name: 'Words' })
  await userEvent.click(box)
  await userEvent.keyboard('{Control>}a{/Control}{ArrowLeft}{Delete}')
  await expect.element(box).toHaveValue('ot cross')
  expect(box.element()).toHaveProperty('selectionStart', 0)
})

it('says a required field is empty only once it has been left', async () => {
  await render(<Field required label="How it sounds" value="" onChange={() => {}} />)
  const box = page.getByRole('textbox', { name: 'How it sounds' })
  await expect.element(box).not.toHaveAttribute('aria-invalid')
  await userEvent.click(box)
  await userEvent.tab()
  await expect.element(box).toHaveAttribute('aria-invalid', 'true')
  await expect.element(page.getByText('This can’t be empty.')).toBeVisible()
})

it('waits with a problem until the field is left, then shows it until it is right', async () => {
  function Numbers() {
    const [value, setValue] = useState('')
    return (
      <Field
        label="Numerals"
        value={value}
        problem={value === '' || value === 'V' ? undefined : 'Not a numeral.'}
        onChange={setValue}
      />
    )
  }
  await render(<Numbers />)
  const field = page.getByRole('textbox', { name: 'Numerals' })
  const said = page.getByText('Not a numeral.')
  await field.click()
  await userEvent.keyboard('b')
  await expect.element(said).not.toBeInTheDocument()
  await userEvent.keyboard('{Enter}')
  await expect.element(said).toBeVisible()
  await field.fill('V')
  await expect.element(said).not.toBeInTheDocument()
  await userEvent.keyboard('x')
  await userEvent.tab()
  await expect.element(said).toBeVisible()
  await field.click()
  await expect.element(said).toBeVisible()
})

it('keeps the fill of an autofilled text box inside its frame', async () => {
  const { container } = await render(
    <Field label="Password" type="password" value="" onChange={() => undefined} />,
  )
  const frame = elementIn(container, '[data-slot=input-group]', HTMLElement)
  const box = elementIn(container, '[data-slot=input-group-control]', HTMLElement)
  if (!frame || !box) throw new Error('no field')
  const [around, within] = [frame.getBoundingClientRect(), box.getBoundingClientRect()]
  expect([within.top - around.top, around.bottom - within.bottom]).toEqual([1, 1])
})

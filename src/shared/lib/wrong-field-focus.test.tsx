import { useEffect, useState } from 'react'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { Field } from '@piano/ui'
import { startWrongFieldFocus } from './wrong-field-focus'

function ProgressionForm() {
  useEffect(startWrongFieldFocus, [])
  const [chords, setChords] = useState('Hx')
  const [checked, setChecked] = useState(false)
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        setChecked(true)
      }}
    >
      <Field label="Name" value="Evening song" onChange={() => undefined} />
      <Field
        label="Chords"
        value={chords}
        onChange={setChords}
        error={checked && chords === 'Hx' ? 'Not a chord' : undefined}
      />
      <button type="submit">Create</button>
    </form>
  )
}

it('goes to the first wrong field when a form is refused, and stays put when it is right', async () => {
  await render(<ProgressionForm />)
  const create = page.getByRole('button', { name: 'Create' })
  await create.click()
  await expect.element(page.getByRole('textbox', { name: 'Chords' })).toHaveFocus()
  await page.getByRole('textbox', { name: 'Chords' }).fill('Am')
  await create.click()
  await expect.element(create).toHaveFocus()
})

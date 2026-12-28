import { useState } from 'react'
import { expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { Stepper } from '@piano/ui'

function Tempo() {
  const [tempo, setTempo] = useState(60)
  return (
    <Stepper
      label="Tempo"
      value={tempo}
      min={30}
      max={240}
      step={4}
      format={(bpm) => `${bpm} BPM`}
      onChange={setTempo}
    />
  )
}

function Goal() {
  const [minutes, setMinutes] = useState(5)
  return (
    <Stepper
      label="Goal"
      value={minutes}
      values={[0, 5, 15]}
      format={(each) => (each === 0 ? 'Off' : `${each} min`)}
      onChange={setMinutes}
    />
  )
}

it('keeps the number that was typed, between its steps too, and says it in words', async () => {
  await render(<Tempo />)
  await page.getByRole('textbox', { name: 'Tempo' }).fill('97')
  await userEvent.keyboard('{Enter}')
  await expect.element(page.getByText('97 BPM')).toBeInTheDocument()
})

it('steps through a list and stops at its ends', async () => {
  await render(<Goal />)
  const [less, more] = page.getByRole('button').all()
  if (!less || !more) throw new Error('no buttons')
  await more.click()
  await expect.element(page.getByText('15 min')).toBeVisible()
  await expect.element(more).toBeDisabled()
  await less.click()
  await less.click()
  await expect.element(page.getByText('Off')).toBeVisible()
  await expect.element(less).toBeDisabled()
})

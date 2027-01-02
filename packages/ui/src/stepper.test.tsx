import { useState } from 'react'
import { expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import '@/styles/index.css'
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

it.each([<Goal key="list" />, <Tempo key="number" />])(
  'keeps the focus on its button at the end',
  async (stepper) => {
    await render(stepper)
    const more = page.getByRole('button').last()
    more.element().focus()
    for (let press = 0; press < 50; press++) await userEvent.keyboard('{Enter}')
    await expect.element(more).toBeDisabled()
    await expect.element(more).toHaveFocus()
  },
)

it.each([
  { step: 0.1, start: 0.6, keys: '{ArrowUp}', said: [0.7] },
  { step: 0.1, start: 1, keys: '{Shift>}{ArrowUp}{/Shift}', said: [2] },
  { step: 0.25, start: 0.5, keys: '{ArrowDown}', said: [0.25] },
  { step: 1, start: 7, keys: '{ArrowUp}{ArrowUp}', said: [8, 9] },
  { step: 5, start: 60, keys: '{Shift>}{ArrowUp}{/Shift}', said: [110] },
])('from $start by $step, $keys gives $said', async ({ step, start, keys, said }) => {
  const onChange = vi.fn<(value: number) => void>()
  function Steps() {
    const [value, setValue] = useState(start)
    return (
      <Stepper
        label="Steps"
        value={value}
        min={0}
        max={200}
        step={step}
        onChange={(next) => {
          onChange(next)
          setValue(next)
        }}
      />
    )
  }
  await render(<Steps />)
  await page.getByRole('textbox', { name: 'Steps' }).click()
  await userEvent.keyboard(keys)
  expect(onChange.mock.calls).toEqual(said.map((value) => [value]))
})

it.each([
  ['a list', <Goal key="list" />, '15 min'],
  ['a number', <Tempo key="number" />, '64 BPM'],
])('says the new value of %s after a press', async (_, stepper, said) => {
  await render(stepper)
  await page.getByRole('button').last().click()
  await expect.element(page.getByRole('status')).toHaveTextContent(said)
})

it('keeps the unit beside the number a button changed, and takes it away while a number is typed', async () => {
  await render(<Tempo />)
  await page.getByRole('button').last().click()
  await expect.element(page.getByText('64 BPM')).toBeVisible()
  await page.getByRole('textbox', { name: 'Tempo' }).click({ force: true })
  await expect.element(page.getByText('64 BPM')).not.toBeVisible()
})

it('reads a decimal comma typed in English', async () => {
  const onChange = vi.fn<(value: number) => void>()
  await render(<Stepper label="Gap" value={3} min={0} max={10} step={0.5} onChange={onChange} />)
  await page.getByRole('textbox', { name: 'Gap' }).click()
  await userEvent.keyboard('{ControlOrMeta>}a{/ControlOrMeta}{Backspace}1,5{Enter}')
  expect(onChange.mock.calls).toEqual([[1.5]])
})

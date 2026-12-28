import { useState } from 'react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import '@/styles/index.css'
import { StaffWheel } from './StaffWheel'

beforeEach(() => {
  vi.spyOn(Element.prototype, 'setPointerCapture').mockImplementation(() => undefined)
})
afterEach(() => {
  vi.restoreAllMocks()
  turned.mockClear()
})

const COUNTS = Array.from({ length: 16 }, (_, at) => at + 1)

const turned = vi.fn()

function Held() {
  const [value, setValue] = useState(4)
  const turn = (next: number) => {
    turned(next)
    setValue(next)
  }
  return (
    <StaffWheel
      label="Time"
      top={{ label: 'Beats', values: COUNTS, value, onChange: turn }}
      bottom={4}
    />
  )
}

const point = (type: string, y: number, { pointerId = 1, button = 0 } = {}) =>
  page
    .getByRole('spinbutton')
    .element()
    .dispatchEvent(
      new PointerEvent(type, { bubbles: true, pointerId, button, buttons: 1, clientY: y }),
    )

const shows = (value: number) =>
  expect.element(page.getByRole('spinbutton')).toHaveAttribute('aria-valuenow', String(value))

it('counts the whole distance, however many moves come before it is drawn', async () => {
  await render(<Held />)
  point('pointerdown', 200)
  for (const y of [172, 144, 116]) point('pointermove', y)
  point('pointerup', 116)
  await shows(7)
})

it('comes back when the finger comes back', async () => {
  await render(<Held />)
  point('pointerdown', 200)
  point('pointermove', 116)
  await shows(7)
  point('pointermove', 200)
  await shows(4)
})

it('follows only the finger that took it', async () => {
  await render(<Held />)
  point('pointerdown', 200)
  point('pointermove', 172)
  await shows(5)
  point('pointermove', 260, { pointerId: 2 })
  point('pointerup', 260, { pointerId: 2 })
  point('pointermove', 144)
  await shows(6)
})

it('is not turned by the right button', async () => {
  await render(<Held />)
  point('pointerdown', 200, { button: 2 })
  point('pointermove', 172)
  point('pointerup', 172, { button: 2 })
  expect(turned).not.toHaveBeenCalled()
})

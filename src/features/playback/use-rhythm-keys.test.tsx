import { expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { useRhythmKeys } from './use-rhythm-keys'

const tap = vi.fn()
const choose = vi.fn()

function Rhythm() {
  useRhythmKeys(true, tap)
  return (
    <div role="menu">
      <button role="menuitem" onClick={choose}>
        Swing
      </button>
    </div>
  )
}

it('taps with Space, but leaves it to an open menu', async () => {
  await render(<Rhythm />)
  await userEvent.keyboard(' ')
  expect(tap).toHaveBeenCalledTimes(1)
  page.getByRole('menuitem').element().focus()
  await userEvent.keyboard(' ')
  expect(choose).toHaveBeenCalledTimes(1)
  expect(tap).toHaveBeenCalledTimes(1)
})

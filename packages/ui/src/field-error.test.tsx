import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { FieldError } from './FieldError'

it('shows nothing, its sign included, until there is something to say', async () => {
  const screen = await render(<FieldError>{null}</FieldError>)
  expect(screen.container.querySelector('svg')).toBeNull()
  await screen.rerender(<FieldError>Wrong password</FieldError>)
  await expect.element(page.getByRole('alert')).toHaveTextContent('Wrong password')
  expect(screen.container.querySelector('svg')).not.toBeNull()
})

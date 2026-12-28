import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { StatusMessage } from './StatusMessage'

it('shows nothing, its sign included, until there is something to say', async () => {
  const screen = await render(<StatusMessage look="line" title={null} />)
  expect(screen.container.querySelector('svg')).toBeNull()
  await screen.rerender(<StatusMessage look="line" title="Wrong password" />)
  await expect.element(page.getByRole('alert')).toHaveTextContent('Wrong password')
  expect(screen.container.querySelector('svg')).not.toBeNull()
})

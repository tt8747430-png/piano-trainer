import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { Avatar } from './Avatar'

const DOT = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'

it('shows the initial while the picture cannot be loaded, and the next picture that can', async () => {
  const { container, rerender } = await render(
    <Avatar name="Clara" size="large" picture="data:image/png;base64,broken" />,
  )
  await expect.poll(() => container.textContent).toBe('C')
  await rerender(<Avatar name="Clara" size="large" picture={DOT} />)
  expect(container.querySelector('img')?.src).toBe(DOT)
})

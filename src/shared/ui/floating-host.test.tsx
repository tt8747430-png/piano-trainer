import '@/styles/index.css'
import { act } from 'react'
import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { FloatingActions, FloatingHost } from './FloatingActions'

const touch = (element: Element) =>
  act(() => {
    element.dispatchEvent(new PointerEvent('click', { pointerType: 'touch', bubbles: true }))
  })

function Page({ selecting }: { selecting: boolean }) {
  return (
    <FloatingHost screen="songs">
      <main>
        <p>Lightly Row</p>
        <FloatingActions floats={selecting}>
          <button type="button">{selecting ? 'Archive' : 'Start'}</button>
        </FloatingActions>
      </main>
    </FloatingHost>
  )
}

const hidden = () =>
  document.querySelector('[data-slot="floating-host"]')?.hasAttribute('data-hidden')

it('puts the floating buttons away on a tap on the page, and back on the next', async () => {
  const screen = await render(<Page selecting={false} />)
  await touch(screen.getByText('Lightly Row').element())
  expect(hidden()).toBe(true)
  await touch(screen.getByText('Lightly Row').element())
  expect(hidden()).toBe(false)
})

it('keeps the selection bar while songs are chosen', async () => {
  const screen = await render(<Page selecting />)
  await touch(screen.getByText('Lightly Row').element())
  expect(hidden()).toBe(false)
})

it('shows the selection bar though the buttons were put away', async () => {
  const screen = await render(<Page selecting={false} />)
  await touch(screen.getByText('Lightly Row').element())
  await screen.rerender(<Page selecting />)
  expect(hidden()).toBe(false)
})

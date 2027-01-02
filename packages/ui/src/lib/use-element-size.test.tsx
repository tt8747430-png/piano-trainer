import { memo, useEffect, useRef } from 'react'
import { expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { useElementWidth, useHasWidth } from './use-element-size'

function Measured({ wide }: { wide: boolean }) {
  const box = useRef<HTMLDivElement>(null)
  const width = useElementWidth(box)
  return (
    <>
      {wide ? (
        <div key="wide" ref={box} style={{ width: 300 }} />
      ) : (
        <div key="narrow" ref={box} style={{ width: 120 }} />
      )}
      <output>{width}</output>
    </>
  )
}

it('measures the element shown now, also after another has taken its place', async () => {
  const screen = await render(<Measured wide />)
  await expect.element(page.getByRole('status')).toHaveTextContent('300')
  await screen.rerender(<Measured wide={false} />)
  await expect.element(page.getByRole('status')).toHaveTextContent('120')
  await screen.rerender(<Measured wide />)
  await expect.element(page.getByRole('status')).toHaveTextContent('300')
})

function Counted({ size, drawn }: { size: { width: number; height: number }; drawn: () => void }) {
  return (
    <div style={size}>
      <Room drawn={drawn} />
    </div>
  )
}

const Room = memo(function Room({ drawn }: { drawn: () => void }) {
  const box = useRef<HTMLDivElement>(null)
  const width = useElementWidth(box)
  const roomy = useHasWidth(box, 200)
  useEffect(drawn)
  return (
    <div ref={box} style={{ height: '100%' }}>
      <output>{roomy ? `${width} roomy` : width}</output>
    </div>
  )
})

it('draws again only when what it asked for has changed', async () => {
  const drawn = vi.fn()
  const screen = await render(<Counted size={{ width: 300, height: 50 }} drawn={drawn} />)
  await expect.element(page.getByRole('status')).toHaveTextContent('300 roomy')
  const before = drawn.mock.calls.length
  await screen.rerender(<Counted size={{ width: 300, height: 90 }} drawn={drawn} />)
  await new Promise((resolve) => setTimeout(resolve, 100))
  expect(drawn).toHaveBeenCalledTimes(before)
  await screen.rerender(<Counted size={{ width: 150, height: 90 }} drawn={drawn} />)
  await expect.element(page.getByRole('status')).toHaveTextContent('150')
})

import { useRef } from 'react'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { useElementSize } from './use-element-size'

function Measured({ wide }: { wide: boolean }) {
  const box = useRef<HTMLDivElement>(null)
  const { width } = useElementSize(box)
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

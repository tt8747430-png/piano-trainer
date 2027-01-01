import { useRef } from 'react'
import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { useEdgeScroll } from './use-edge-scroll'

const frames = async (count: number) => {
  for (let i = 0; i < count; i += 1) await new Promise(requestAnimationFrame)
}

function Host() {
  const ref = useRef<HTMLDivElement>(null)
  useEdgeScroll(ref, 'pages')
  return (
    <div ref={ref}>
      <div data-testid="scroller" style={{ width: 300, height: 200, overflow: 'auto' }}>
        <div style={{ height: 20_000 }} />
      </div>
    </div>
  )
}

it('stops scrolling when the pointer is let go outside the score', async () => {
  const screen = await render(<Host />)
  const scroller = screen.getByTestId('scroller').element()
  const { left, bottom } = scroller.getBoundingClientRect()
  scroller.dispatchEvent(
    new PointerEvent('pointermove', {
      bubbles: true,
      buttons: 1,
      pointerType: 'mouse',
      clientX: left + 150,
      clientY: bottom + 40,
    }),
  )
  await frames(5)
  expect(scroller.scrollTop).toBeGreaterThan(0)
  document.body.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }))
  await frames(2)
  const stopped = scroller.scrollTop
  await frames(5)
  expect(scroller.scrollTop).toBe(stopped)
})

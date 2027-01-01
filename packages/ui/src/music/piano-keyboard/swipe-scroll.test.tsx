import '@/styles/index.css'
import { useRef } from 'react'
import { afterEach, expect, it } from 'vitest'
import { cdp, page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { useSwipeScroll } from './use-swipe-scroll'

const motion = (value: 'no-preference' | 'reduce') =>
  cdp().send('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-motion', value }],
  })

afterEach(() => motion('reduce'))

function Keys() {
  const scroller = useRef<HTMLDivElement>(null)
  const swipe = useSwipeScroll(scroller)
  return (
    <div
      ref={scroller}
      role="group"
      aria-label="Keys"
      style={{ width: 300, overflowX: 'auto' }}
      onPointerDown={swipe.start}
      onPointerMove={swipe.move}
      onPointerUp={swipe.end}
      onPointerCancel={swipe.end}
    >
      <div style={{ width: 4000, height: 100 }} />
    </div>
  )
}

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))

async function swiped(rest: number, end: 'pointerup' | 'pointercancel' = 'pointerup') {
  await render(<Keys />)
  const keys = page.getByRole('group', { name: 'Keys' }).element()
  const touch = (type: string, clientX: number) =>
    keys.dispatchEvent(
      new PointerEvent(type, { pointerId: 1, pointerType: 'touch', clientX, bubbles: true }),
    )
  touch('pointerdown', 250)
  for (let x = 235; x >= 100; x -= 15) {
    touch('pointermove', x)
    await new Promise((done) => requestAnimationFrame(done))
  }
  await wait(rest)
  const put = keys.scrollLeft
  touch(end, 100)
  await wait(200)
  return keys.scrollLeft - put
}

it('glides on after a quick swipe', async () => {
  await motion('no-preference')
  expect(await swiped(0)).toBeGreaterThan(20)
})

it.each([
  ['the finger rested before it lifted', 'no-preference', 200, 'pointerup'],
  ['the browser took the touch away', 'no-preference', 0, 'pointercancel'],
  ['the person asked for less motion', 'reduce', 0, 'pointerup'],
] as const)('stays where it was put when %s', async (_, preference, rest, end) => {
  await motion(preference)
  expect(await swiped(rest, end)).toBe(0)
})

import '@/styles/index.css'
import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { StickyClefMargin } from './StickyClefMargin'
import { PageCanvas } from './PageCanvas'
import { elementIn, SLOT_HOOK } from '@piano/ui/lib'
import { useRef } from 'react'

function Strip() {
  const system = useRef<HTMLDivElement>(null)
  return (
    <div ref={system} {...SLOT_HOOK.on('sheet-system')} style={{ width: 4000, height: 80 }}>
      <StickyClefMargin system={system} />
    </div>
  )
}

it('tells the pinned clef where the page is, and nothing above the music', async () => {
  const screen = await render(
    <div style={{ width: 300, height: 300 }}>
      <PageCanvas leastZoom={1}>
        <Strip />
      </PageCanvas>
    </div>,
  )
  const canvas = elementIn(screen.container, SLOT_HOOK.is('page-canvas'), HTMLElement)
  const strip = elementIn(screen.container, SLOT_HOOK.is('magic-margin'), HTMLElement)
  if (!canvas || !strip) throw new Error('The canvas was not drawn')
  canvas.dispatchEvent(
    new WheelEvent('wheel', {
      deltaX: 120,
      bubbles: true,
      cancelable: true,
      clientX: 50,
      clientY: 50,
    }),
  )
  await expect.poll(() => Number(strip.style.getPropertyValue('--canvas-left'))).toBeGreaterThan(50)
  const above = elementIn(canvas, 'div', HTMLElement)
  expect(above?.style.getPropertyValue('--canvas-left')).toBe('')
})

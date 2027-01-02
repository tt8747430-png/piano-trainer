import '@/styles/index.css'
import { memo, useEffect, useRef } from 'react'
import { expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { elementIn, SLOT_HOOK } from '../lib'
import { useCanvasReveal } from './canvas-reveal'
import { CanvasZoomHost, type CanvasZoom } from './canvas-zoom'
import { PageCanvas } from './PageCanvas'

const COVERED = 150

it('fits the page above the panel that covers the sheet', async () => {
  const given: { zoom: CanvasZoom | null } = { zoom: null }
  const screen = await render(
    <CanvasZoomHost
      value={(zoom) => {
        given.zoom = zoom
      }}
    >
      <div style={{ width: 300, height: 400 }}>
        <PageCanvas covered={{ bottom: COVERED }}>
          <div {...SLOT_HOOK.on('sheet-page')} style={{ width: 400, height: 560 }} />
        </PageCanvas>
      </div>
    </CanvasZoomHost>,
  )
  const bottom = (slot: 'sheet-page' | 'page-canvas') =>
    elementIn(screen.container, SLOT_HOOK.is(slot), HTMLElement)?.getBoundingClientRect().bottom ??
    0
  await expect.poll(() => given.zoom).not.toBeNull()
  given.zoom?.fitPage()
  expect(bottom('sheet-page')).toBeLessThanOrEqual(bottom('page-canvas') - COVERED)
})

const Mark = memo(function Mark({ drawn }: { drawn: () => void }) {
  const mark = useRef<HTMLSpanElement>(null)
  const reveal = useCanvasReveal()
  useEffect(drawn)
  return (
    <>
      <button onClick={() => mark.current && reveal?.(mark.current)}>Show the mark</button>
      <span
        ref={mark}
        data-testid="mark"
        style={{ position: 'absolute', top: 900, left: 0, width: 10, height: 20 }}
      />
    </>
  )
})

function Covered({ bottom, drawn }: { bottom: number; drawn: () => void }) {
  return (
    <div style={{ width: 300, height: 400 }}>
      <PageCanvas covered={{ bottom }}>
        <div style={{ width: 300, height: 1200 }}>
          <Mark drawn={drawn} />
        </div>
      </PageCanvas>
    </div>
  )
}

it('keeps what it brought into view clear of a panel that then covers it, without drawing the score again', async () => {
  const drawn = vi.fn()
  const screen = await render(<Covered bottom={0} drawn={drawn} />)
  const canvas = () =>
    elementIn(screen.container, SLOT_HOOK.is('page-canvas'), HTMLElement) ?? document.body
  const markEnds = () =>
    screen.getByTestId('mark').element().getBoundingClientRect().bottom -
    canvas().getBoundingClientRect().top
  canvas().dispatchEvent(new WheelEvent('wheel', { deltaY: 10, bubbles: true, cancelable: true }))
  await screen.getByRole('button', { name: 'Show the mark' }).click()
  await expect.poll(markEnds).toBeLessThanOrEqual(400)
  const before = drawn.mock.calls.length
  await screen.rerender(<Covered bottom={COVERED} drawn={drawn} />)
  await expect.poll(markEnds).toBeLessThanOrEqual(400 - COVERED)
  expect(drawn).toHaveBeenCalledTimes(before)
})

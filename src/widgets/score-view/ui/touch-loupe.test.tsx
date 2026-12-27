import { useState } from 'react'
import { afterEach, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { elementIn, elementsIn, SLOT_HOOK } from '@piano/ui/lib'
import type { Shadow } from '../model/shadow-note'
import { TouchLoupe } from './TouchLoupe'
import '@/styles/index.css'

const BARS = [0, 1, 2, 3, 4, 5, 6, 7]
const FINGER = { x: 200, y: 400 }

function Canvas({ drawing, shadow }: { drawing: string; shadow?: Shadow }) {
  const [sheet, setSheet] = useState<HTMLDivElement | null>(null)
  return (
    <div style={{ transform: 'translate(-90px, 20px) scale(1.5)', transformOrigin: '0 0' }}>
      <div ref={setSheet} style={{ position: 'relative', width: 2400, height: 80 }}>
        <div {...SLOT_HOOK.on('score')}>
          <svg key={drawing} width="2400" height="80" viewBox="0 0 2400 80">
            <defs>
              <path id={drawing} d="M0 0h8v8h-8z" />
            </defs>
            <g className="system">
              {BARS.map((bar) => (
                <g key={bar} className="measure" data-bar={bar}>
                  <use href={`#${drawing}`} x={bar * 300 + 190} y="40" />
                </g>
              ))}
            </g>
          </svg>
        </div>
        {sheet ? (
          <TouchLoupe at={{ sheet, x: 194, y: 44, finger: FINGER, ...(shadow && { shadow }) }} />
        ) : null}
      </div>
    </div>
  )
}

const loupe = () => elementIn(document, '[data-slot="touch-loupe"]', HTMLElement)
const glyphs = () => elementsIn(loupe() ?? document.body, 'use', SVGUseElement)

afterEach(() => window.scrollTo(0, 0))

it('stands over the finger, whatever the canvas is moved and zoomed to', async () => {
  await render(<Canvas drawing="first" />)
  await expect.poll(() => glyphs().length).toBeGreaterThan(0)
  const box = loupe()?.getBoundingClientRect()
  expect(box?.width).toBeCloseTo(112)
  expect((box?.left ?? 0) + (box?.width ?? 0) / 2).toBeCloseTo(FINGER.x)
  expect(box?.bottom).toBeLessThan(FINGER.y)
  const glyph = glyphs()[0]?.getBoundingClientRect()
  expect((glyph?.left ?? 0) + (glyph?.width ?? 0) / 2).toBeCloseTo(FINGER.x)
  expect(glyph?.width).toBeCloseTo(24)
})

it('shows the music as it is drawn again, and only the bars near the finger', async () => {
  const screen = await render(<Canvas drawing="first" />)
  await expect.poll(() => glyphs().length).toBeGreaterThan(0)
  await screen.rerender(<Canvas drawing="second" />)
  await expect.poll(() => glyphs()[0]?.getAttribute('href')).toBe('#second')
  expect(glyphs()[0]?.getBoundingClientRect().width).toBeGreaterThan(0)
  expect(glyphs().length).toBeLessThan(BARS.length)
})

it('shows the note about to be written over the music, at the same size', async () => {
  await render(
    <Canvas drawing="first" shadow={{ left: 190, top: 40, width: 8, height: 8, ledgers: [] }} />,
  )
  await expect.poll(() => glyphs().length).toBeGreaterThan(0)
  const shadow = elementIn(loupe() ?? document.body, '[data-slot="shadow-note"]', HTMLElement)
  const box = shadow?.getBoundingClientRect()
  const glyph = glyphs()[0]?.getBoundingClientRect()
  const middle = (rect: DOMRect | undefined) => (rect?.left ?? 0) + (rect?.width ?? 0) / 2
  expect(middle(box)).toBeCloseTo(middle(glyph))
  expect((box?.top ?? 0) + (box?.height ?? 0) / 2).toBeCloseTo(
    (glyph?.top ?? 0) + (glyph?.height ?? 0) / 2,
  )
})

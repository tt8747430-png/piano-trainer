import { useRef } from 'react'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { CanvasScale } from '../canvas-zoom'
import { CrispLines } from './CrispLines'
import './score.css'

const UNITS = 1000
const WIDTH = 100

function Drawing({ zoom }: { zoom: number }) {
  const host = useRef<HTMLDivElement>(null)
  return (
    <CanvasScale value={zoom}>
      <div style={{ transform: `scale(${zoom})`, transformOrigin: '0 0' }}>
        <div ref={host} data-slot="score">
          <svg width={WIDTH} height={WIDTH}>
            <svg id="drawing" className="definition-scale" viewBox={`0 0 ${UNITS} ${UNITS}`}>
              <g className="staff">
                <path data-testid="line" d="M0 540 L900 540" strokeWidth="13" />
                <g className="stem">
                  <path data-testid="stem" d="M300 540 L300 100" strokeWidth="11" />
                </g>
                <g className="slur">
                  <path data-testid="slur" d="M0 540 C10 20 30 40 900 540" strokeWidth="13" />
                </g>
              </g>
            </svg>
          </svg>
        </div>
        <CrispLines host={host} drawn={UNITS} />
      </div>
    </CanvasScale>
  )
}

const styleOf = (id: string) => getComputedStyle(page.getByTestId(id).element())
const devicePixels = (id: string, zoom: number) => {
  const line = page.getByTestId(id).element()
  const box = line instanceof SVGGraphicsElement ? line.getBBox() : { width: 0, height: 0 }
  return Math.min(box.width, box.height) * (WIDTH / UNITS) * zoom * window.devicePixelRatio
}

it('draws straight lines a whole number of screen pixels wide at every zoom', async () => {
  const { rerender } = await render(<Drawing zoom={0.7758} />)
  for (const zoom of [0.7758, 0.33, 1, 1.37, 2.9]) {
    await rerender(<Drawing zoom={zoom} />)
    for (const id of ['line', 'stem']) {
      const natural = (id === 'line' ? 1.3 : 1.1) * zoom * window.devicePixelRatio
      await expect
        .poll(() => devicePixels(id, zoom))
        .toBeCloseTo(Math.max(1, Math.round(natural)), 2)
      expect(styleOf(id).shapeRendering).toBe('crispedges')
      expect(styleOf(id).stroke).toBe('none')
    }
  }
  expect(styleOf('slur').shapeRendering).toBe('auto')
})

it('never rests a line’s edge on the middle of a pixel, where the browser may leave the line out', async () => {
  await render(<Drawing zoom={1} />)
  const line = page.getByTestId('line').element()
  await expect.poll(() => styleOf('line').stroke).toBe('none')
  const box = line instanceof SVGGraphicsElement ? line.getBBox() : { y: Number.NaN, height: 0 }
  for (const edge of [box.y, box.y + box.height]) {
    const at = edge * (WIDTH / UNITS) * window.devicePixelRatio
    expect(Math.abs((((at % 1) + 1) % 1) - 0.5)).toBeGreaterThan(0.01)
  }
})

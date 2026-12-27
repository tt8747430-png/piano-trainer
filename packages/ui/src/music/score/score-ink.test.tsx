import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import '@/styles/index.css'
import './score.css'

const INK = 'rgb(237, 233, 225)'

it.each(['dir', 'voltaBracket'])(
  'writes the words of a %s in the ink of the sheet',
  async (kind) => {
    await render(
      <div data-slot="score" style={{ color: INK }}>
        <svg className="definition-scale">
          <g className={kind}>
            <text>
              <tspan>dolce</tspan>
            </text>
          </g>
        </svg>
      </div>,
    )
    expect(getComputedStyle(page.getByText('dolce').element()).fill).toBe(INK)
  },
)

it('lets a music symbol take the colour of the note that uses it', async () => {
  const PAINT = 'rgb(225, 158, 140)'
  await render(
    <div data-slot="score" style={{ color: INK }}>
      <svg id="drawing" className="definition-scale">
        <style>{'#drawing path { stroke: currentColor }'}</style>
        <defs>
          <g style={{ fill: PAINT, stroke: PAINT }}>
            <path data-testid="symbol" d="M0 0h9v9z" />
          </g>
        </defs>
      </svg>
    </div>,
  )
  const { fill, stroke } = getComputedStyle(page.getByTestId('symbol').element())
  expect({ fill, stroke }).toEqual({ fill: PAINT, stroke: PAINT })
})

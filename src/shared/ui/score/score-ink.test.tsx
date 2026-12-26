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

import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import '@/styles/index.css'
import './score.css'

const WHITE = 'rgb(255, 255, 255)'

const drawn = (
  <svg>
    <g className="staff" data-staff="treble">
      <g className="layer">
        <path data-testid="note" d="M0 0h9v9z" />
      </g>
    </g>
  </svg>
)

const fill = () => getComputedStyle(page.getByTestId('note').element()).fill

it('draws the notes in the ink of the block they stand in', async () => {
  await render(
    <div data-block-style="" style={{ '--block-text': WHITE }}>
      <div data-slot="score">{drawn}</div>
    </div>,
  )
  expect(fill()).toBe(WHITE)
})

it('greys the notes of a muted staff', async () => {
  await render(
    <div style={{ '--muted-foreground': 'rgb(9, 9, 9)' }}>
      <div data-slot="score" data-muted="treble">
        {drawn}
      </div>
    </div>,
  )
  expect(fill()).toBe('rgb(9, 9, 9)')
})

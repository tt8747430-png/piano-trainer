import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import '@/styles/index.css'

it.each([
  'bg-background',
  'bg-card',
  'bg-popover',
  'bg-muted',
  'bg-inverse',
  'card',
  'layer',
  'window',
  'docked',
])('a strip inside %s fades into the colour of that surface', async (surface) => {
  const screen = await render(
    <div className="bg-inverse">
      <div data-testid="surface" className={surface}>
        <i data-testid="fade" style={{ backgroundColor: 'var(--ground)' }} />
      </div>
    </div>,
  )
  const colourOf = (part: string) =>
    getComputedStyle(screen.getByTestId(part).element()).backgroundColor
  expect(colourOf('fade')).toBe(colourOf('surface'))
})

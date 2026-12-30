import '@/styles/index.css'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { ModePrompt } from './ModePrompt'

const heightOf = () => page.getByTestId('prompt').element().getBoundingClientRect().height

it('keeps its height while it has nothing to say, so the score above stays still', async () => {
  const { rerender } = await render(
    <div data-testid="prompt">
      <ModePrompt feedback={{ kind: 'right' }} />
    </div>,
  )
  const speaking = heightOf()
  await rerender(
    <div data-testid="prompt">
      <ModePrompt feedback={null} />
    </div>,
  )
  expect(speaking).toBeGreaterThan(30)
  expect(heightOf()).toBe(speaking)
})

it.each([150, 370])('says how the run went on one line in %i px', async (width) => {
  const finished = {
    kind: 'finished',
    score: 94,
    hardest: null,
    weak: [],
    slips: {},
    pauses: {},
    played: {},
    bars: 3,
  } as const
  await render(
    <div data-testid="prompt" style={{ width }}>
      <ModePrompt feedback={finished} className="justify-start" />
    </div>,
  )
  expect(heightOf()).toBe(44)
  await expect.element(page.getByText(/94%/).first()).toBeInTheDocument()
})

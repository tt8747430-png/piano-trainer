import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { RunRecord } from './RunRecord'

const said = async (accuracy: number, best: number | null, attempt: number) => {
  const screen = await render(<RunRecord accuracy={accuracy} best={best} attempt={attempt} />)
  return screen.container.textContent
}

it('calls a run a new best only when it beats the best before it', async () => {
  expect(await said(80, null, 1)).toBe('New personal best · Attempt 1')
  expect(await said(90, 80, 2)).toBe('New personal best · Attempt 2')
  expect(await said(80, 80, 3)).toBe('Personal best 80% · Attempt 3')
  expect(await said(70, 80, 4)).toBe('Personal best 80% · Attempt 4')
})

it('names no best until something was right', async () => {
  expect(await said(0, null, 1)).toBe('Attempt 1')
  expect(await said(0, 0, 2)).toBe('Attempt 2')
  expect(await said(0, 80, 3)).toBe('Personal best 80% · Attempt 3')
})

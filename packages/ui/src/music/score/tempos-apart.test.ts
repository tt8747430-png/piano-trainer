import { expect, it } from 'vitest'
import { shiftsApart } from './tempos-apart'

const box = (left: number, right: number) => ({ left, right, top: 0, bottom: 10 })

it('moves a tempo past every heading in its way, not onto the second', () => {
  const headings = [box(0, 200), box(205, 260)]
  expect(shiftsApart(headings, [{ id: 'tempo', ...box(0, 50) }], 8)).toEqual({ tempo: 268 })
})

it('sets a tempo between two headings that leave it room', () => {
  const headings = [box(0, 200), box(300, 360)]
  expect(shiftsApart(headings, [{ id: 'tempo', ...box(0, 50) }], 8)).toEqual({ tempo: 208 })
})

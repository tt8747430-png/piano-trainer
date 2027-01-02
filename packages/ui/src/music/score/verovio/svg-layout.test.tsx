import { expect, it } from 'vitest'
import { crotchets, leftHand, music, onScreen } from './testing/sample-score'

const fineAt = async (x: number) => {
  const score = music(2, [...crotchets(2), ...leftHand(2)], {}, (bar) =>
    bar === 1 ? { fine: true, places: { fine: { x, y: 0 } } } : {},
  )
  const { host } = await onScreen(score, { fill: 600 })
  return host.querySelector('[id$="-fine"]')?.getAttribute('transform')
}

it('leaves Fine where it was dragged, past the last barline too', async () => {
  expect(await fineAt(12)).toBe('translate(1080 0)')
})

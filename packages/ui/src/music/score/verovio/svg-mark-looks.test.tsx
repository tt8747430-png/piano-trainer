import { expect, it } from 'vitest'
import { elementIn } from '../../../lib/elements'
import { crotchets, leftHand, music, onScreen } from './testing/sample-score'

async function beatAt(markSize?: 150) {
  const marks = { dynamic: 'p', dynamicWords: 'dolce', ...(markSize ? { markSize } : {}) } as const
  const { host } = await onScreen(
    music(1, [...crotchets(1, (beat) => (beat === 1 ? marks : undefined)), ...leftHand(1)]),
  )
  document.body.append(host)
  const text = elementIn(host, 'g.dynam text', SVGTextElement)
  const drawn = text?.getScreenCTM()
  const half = (1.464 * 180) / 2
  const at = drawn && new DOMPoint(Number(text?.getAttribute('x')) + half, 0).matrixTransform(drawn)
  host.remove()
  return at?.x
}

it('grows a dynamic with words from its sign, which stays on its beat', async () => {
  const usual = await beatAt()
  expect(usual).toBeGreaterThan(0)
  expect(await beatAt(150)).toBeCloseTo(usual ?? 0, 1)
})

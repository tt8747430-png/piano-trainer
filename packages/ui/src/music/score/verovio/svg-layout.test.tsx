import { expect, it } from 'vitest'
import { systemScore } from '@piano/music/notation'
import { crotchets, leftHand, music, note, onScreen } from './testing/sample-score'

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

it('sets a bar of rests right after its own signs, not after the next line’s key', async () => {
  const key = { tonic: { letter: 'E', accidental: 0 }, minor: false } as const
  const score = music(3, [note(0, 4), note(8, 4)], {}, (bar) => (bar === 2 ? { key } : {}))
  const { layout } = await onScreen(systemScore(score, 0, 2), {
    fill: 700,
    next: score.measures[2],
  })
  const [, rests] = layout.measures
  expect(layout.onsets[1]?.x).toBeLessThan((rests?.x ?? 0) + (rests?.width ?? 0) / 4)
})

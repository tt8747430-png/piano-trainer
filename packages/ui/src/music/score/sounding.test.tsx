import { expect, it } from 'vitest'
import { soundingHeads } from './sounding'
import { BEAT, music, note, onScreen } from './verovio/testing/sample-score'

it.each([
  ['hidden', true],
  ['shown', false],
] as const)('puts a note’s light out at a %s rest', async (_, hidden) => {
  const marks = { hidden: ['rest'] } as const
  const score = music(1, [note(0, 1), note(2, 2, {}, 1)], {
    rests: hidden ? [{ hand: 'rh', startTick: BEAT, durationTicks: BEAT, marks }] : [],
  })
  const { layout } = await onScreen(score)
  expect(soundingHeads(layout, 0)).toEqual(['n-treble-0-1-0'])
  expect(soundingHeads(layout, BEAT)).toEqual([])
  expect(layout.rests?.some(({ staff, tick }) => staff === 'treble' && tick === BEAT)).toBe(!hidden)
})

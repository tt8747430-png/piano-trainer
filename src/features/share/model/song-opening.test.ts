import { expect, it } from 'vitest'
import { songOpening } from './song-opening'

const opening = (openingHand: string, meter = '4/4') =>
  songOpening({ openingHand, meta: { meter } })
const steps = (hand: string) =>
  opening(hand)?.onsets.map(({ heads }) => heads.map(({ step }) => step))

it('draws a public song from the first bar in which the right hand plays', () => {
  expect(steps('r/4 | r/4 | r/1 B4/1 C5+E5/2 | A4/4')).toEqual([[0], [1, 3], [-1]])
  expect(
    opening('r/4 | r/.5 G#4/.5[(,p] B4/1[)] C5/2 | A4/4')?.onsets.map(({ quarters, bar }) => [
      quarters,
      bar,
    ]),
  ).toEqual([
    [0.5, 0],
    [1, 0],
    [2, 0],
    [4, 1],
  ])
})

it('keeps the clef the hand is written in', () => {
  expect(opening('clef:bass D3/4 | E3/4')?.clef).toBe('bass')
  expect(steps('clef:bass D3/4 | E3/4')).toEqual([[0], [1]])
})

it('has nothing to draw when the hand rests, follows the pattern or cannot be read', () => {
  for (const hand of ['r/4 | r/4', '- | -', 'x?/4 | C4/4']) expect(opening(hand)).toBeNull()
})

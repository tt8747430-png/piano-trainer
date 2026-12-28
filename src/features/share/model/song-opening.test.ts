import type { Score } from '@piano/music/notation'
import { expect, it } from 'vitest'
import { songOpening } from './song-opening'

const opening = (openingHand: string) => songOpening({ openingHand, meta: { meter: '4/4' } })

const keysByBar = (score: Score | null) =>
  score?.measures.map((bar) =>
    Object.values(bar.staves).flatMap((voices) =>
      (voices ?? []).flatMap(({ events }) =>
        events.flatMap((event) =>
          event.kind === 'notes' ? [event.notes.map(({ midi }) => midi)] : [],
        ),
      ),
    ),
  )

it('draws a public song from the first bar in which the right hand plays', () => {
  expect(keysByBar(opening('r/4 | r/4 | r/1 B4/1 C5+E5/2 | A4/4'))).toEqual([
    [[71], [72, 76]],
    [[69]],
  ])
})

it('keeps the clef the hand is written in', () => {
  const bass = opening('clef:bass D3/4 | E3/4')
  expect(bass?.staves).toHaveLength(1)
  expect(keysByBar(bass)).toEqual([[[50]], [[52]]])
  expect(bass?.measures[0]?.clefs ?? bass?.staves[0]).not.toEqual(
    opening('D4/4')?.measures[0]?.clefs ?? opening('D4/4')?.staves[0],
  )
})

it('has nothing to draw when the hand rests, follows the pattern or cannot be read', () => {
  for (const hand of ['r/4 | r/4', '- | -', 'x?/4 | C4/4']) expect(opening(hand)).toBeNull()
})

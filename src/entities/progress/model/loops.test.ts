import { describe, expect, it } from 'vitest'
import { LOOPS_KEPT, playedLoops, withLoop, type PlayedLoop, type PlayedLoops } from './loops'

const SONG = 'bz1'
const loop = (first: number, last = first): PlayedLoop => ({ first, last })
const played = (loops: readonly PlayedLoop[], grows = false) =>
  loops.reduce<PlayedLoops>(
    (kept, each, at) => withLoop(kept, SONG, each, grows ? loops[at - 1] : undefined),
    {},
  )[SONG]

describe('the loops a song remembers', () => {
  it.each([
    ['the latest first', [loop(4, 7), loop(1)], false, [loop(1), loop(4, 7)]],
    ['one played again once', [loop(4, 7), loop(1), loop(4, 7)], false, [loop(4, 7), loop(1)]],
    ['a loop inside another', [loop(4, 7), loop(5)], false, [loop(5), loop(4, 7)]],
    ['a growing loop at its last size', [loop(7), loop(6, 7), loop(5, 7)], true, [loop(5, 7)]],
  ])('keeps %s', (_, loops, grows, kept) => {
    expect(played(loops, grows)).toEqual(kept)
  })

  it('keeps a loop chosen earlier inside one that grew past it', () => {
    const before = { [SONG]: [loop(7), loop(6)] }
    expect(withLoop(before, SONG, loop(6, 7), loop(7))[SONG]).toEqual([loop(6, 7), loop(6)])
  })

  it('forgets the oldest past its limit', () => {
    const many = Array.from({ length: LOOPS_KEPT + 2 }, (_, bar) => loop(bar))
    expect(played(many)).toEqual(many.toReversed().slice(0, LOOPS_KEPT))
  })

  it('reads only loops that can be played', () => {
    expect(playedLoops([loop(2, 3), loop(3, 2), { first: -1, last: 1 }, 'x'])).toEqual([loop(2, 3)])
    expect(playedLoops([])).toBeUndefined()
  })
})

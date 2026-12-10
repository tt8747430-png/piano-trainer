import { describe, expect, it } from 'vitest'
import { draftOf } from '../testing/test-draft'
import { versesMoved } from './lyric-verses'

describe('versesMoved', () => {
  it('moves the chosen syllables a verse down and back up, and not above the first', () => {
    const draft = draftOf({ hands: { rh: 'C4/1 E4/1 G4/1 A4/1 | B4/2 C5/2', lh: 'r/4 | r/4' } })
    const sung = {
      ...draft,
      hands: {
        ...draft.hands,
        rh: draft.hands.rh.map((n, i) =>
          i < 2 ? { ...n, lyrics: [{ text: `la${i}`, hyphen: false, held: 0 }] } : n,
        ),
      },
    }
    const down = versesMoved(sung, 'rh', { from: 0, to: 4 * 5040 }, 1)
    expect(down.hands.rh.map((n) => n.lyrics?.map((s) => s?.text ?? null))).toEqual([
      [null, 'la0'],
      [null, 'la1'],
      undefined,
      undefined,
      undefined,
      undefined,
    ])
    expect(versesMoved(down, 'rh', { from: 0, to: 4 * 5040 }, -1).hands.rh).toEqual(sung.hands.rh)
    expect(versesMoved(sung, 'rh', { from: 0, to: 4 * 5040 }, -1)).toBe(sung)
  })
})

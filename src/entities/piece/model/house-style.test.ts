import { describe, expect, it } from 'vitest'
import { houseStyleOf } from './song-layouts'

describe('a song’s house style, as Sibelius’s Import House Style', () => {
  it('takes the score layout and the notation rules, not the song’s own label positions', () => {
    expect(
      houseStyleOf({
        layouts: { score: { staffSize: 6, moves: { title: { text: { x: 2, y: 0 } } } } },
        notation: { beamSlant: 'flat' },
      }),
    ).toEqual({ format: { staffSize: 6 }, notation: { beamSlant: 'flat' } })
  })

  it('gives the standard style for a song with none of its own', () => {
    expect(houseStyleOf({})).toEqual({ format: {}, notation: {} })
  })
})

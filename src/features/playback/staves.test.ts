import { describe, expect, it } from 'vitest'
import { isStavesParam, readStaves } from './staves'

describe('readStaves', () => {
  it('keeps the other tracks of a saved view that still has a half-volume one', () => {
    expect(isStavesParam('uhs1,l0s1')).toBe(true)
    expect(readStaves('uhs1,l0s1')).toMatchObject({
      treble: { play: true, show: true },
      bass: { play: false, show: true },
    })
  })
})

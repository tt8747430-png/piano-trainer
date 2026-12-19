import { describe, expect, it } from 'vitest'
import { patternFacts } from './pattern-facts'
import { eventFigure } from './types'

const pattern = (rh: string, lh: string, triplets = false) => ({
  id: 'p',
  rh: eventFigure(rh, { triplets }),
  lh: eventFigure(lh, { triplets }),
})

describe('what a pattern is like, read from its notes', () => {
  it('names held or repeated chords block, single notes broken, both mixed', () => {
    expect(patternFacts(pattern('0/16 C', '0/16 L1')).texture).toBe('block')
    expect(patternFacts(pattern('6/2 v1,8/2 v3,10/2 v2,12/2 v4', '0/16 L1')).texture).toBe('broken')
    expect(patternFacts(pattern('0/2 U,2/2 v1,4/2 U,6/2 v1', '0/16 L1')).texture).toBe('mixed')
  })

  it('hears triplet eighths as swing, a note held over the beat as syncopated, else straight', () => {
    expect(patternFacts(pattern('3/2 C,9/2 C', '0/2 L1,2/1 L5', true)).feel).toBe('swing')
    expect(patternFacts(pattern('0/6 C,6/10 C', '0/16 L1')).feel).toBe('syncopated')
    expect(patternFacts(pattern('0/4 C,4/4 C,8/4 C,12/4 C', '0/4 L1,8/4 L5')).feel).toBe('straight')
  })
})

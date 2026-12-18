import { describe, expect, it } from 'vitest'
import { PERSONAL_PATTERNS_STEPS } from './steps'

describe('the patterns save, version 1 to 2', () => {
  it('keeps the made patterns as patterns, each named in both languages', () => {
    const v1 = {
      favourites: ['my-1'],
      hidden: [],
      own: [{ id: 'my-1', name: 'Rocking', rh: 'block', lh: 'root' }],
      nextOwn: 2,
    }
    expect(PERSONAL_PATTERNS_STEPS[1](v1)).toStrictEqual({
      favourites: ['my-1'],
      hidden: [],
      patterns: [{ id: 'my-1', name: { en: 'Rocking', ru: 'Rocking' }, rh: 'block', lh: 'root' }],
      nextPattern: 2,
    })
  })

  it('leaves a save it cannot read as it is', () => {
    expect(PERSONAL_PATTERNS_STEPS[1]('broken')).toBe('broken')
  })
})

describe('the patterns save, version 2 to 3', () => {
  it('gives the made patterns their pattern ids, in the list and among the favourites', () => {
    const v2 = {
      favourites: ['my-1', 'waltz', 'my-3'],
      hidden: ['waltz'],
      patterns: [{ id: 'my-1', name: { en: 'Rocking', ru: 'Rocking' }, rh: 'block', lh: 'root' }],
      nextPattern: 4,
    }
    expect(PERSONAL_PATTERNS_STEPS[2](v2)).toStrictEqual({
      favourites: ['pattern-1', 'waltz', 'pattern-3'],
      hidden: ['waltz'],
      patterns: [
        { id: 'pattern-1', name: { en: 'Rocking', ru: 'Rocking' }, rh: 'block', lh: 'root' },
      ],
      nextPattern: 4,
    })
  })

  it('leaves a save it cannot read as it is', () => {
    expect(PERSONAL_PATTERNS_STEPS[2]('broken')).toBe('broken')
  })
})

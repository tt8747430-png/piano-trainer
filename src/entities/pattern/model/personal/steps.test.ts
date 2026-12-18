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

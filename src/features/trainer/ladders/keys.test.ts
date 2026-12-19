import { describe, expect, it } from 'vitest'
import { ROLE_LEVEL } from './keys'

describe('the chord-role levels', () => {
  it('ask for the numerals of each level, computed from the key', () => {
    expect(Object.values(ROLE_LEVEL).map((level) => level.numerals.join(' '))).toEqual([
      'I IV V',
      'I IV V vi',
      'I ii iii IV V vi',
      'I ii iii IV V vi vii°',
      'i ii° III iv V VI VII',
    ])
  })
})

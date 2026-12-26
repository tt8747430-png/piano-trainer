import { describe, expect, it } from 'vitest'
import { staffNamingOf } from './piece-layout'

describe('staffNamingOf', () => {
  it('prints the name of a single player on the first system only', () => {
    expect(staffNamingOf(undefined, 1)).toEqual({ first: 'full', later: 'none' })
  })

  it('shortens the names of several players on later systems', () => {
    expect(staffNamingOf(undefined, 2)).toEqual({ first: 'full', later: 'short' })
  })

  it("keeps the layout's own choice", () => {
    const own = { first: 'none', later: 'short' } as const
    expect(staffNamingOf({ staffNames: own }, 1)).toEqual(own)
  })
})

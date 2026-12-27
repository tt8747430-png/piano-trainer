import { describe, expect, it } from 'vitest'
import {
  EXPRESSIONS,
  expressionCode,
  expressionMeaning,
  expressionName,
  expressionText,
  tempoHeldAt,
  tempoMovedTo,
} from './marks'

describe('the expressions', () => {
  it('saves each one under its own code, named and explained in both languages', () => {
    const codes = EXPRESSIONS.map(expressionCode)
    expect(new Set(codes).size).toBe(codes.length)
    for (const expression of EXPRESSIONS)
      for (const locale of ['en', 'ru'] as const) {
        expect(expressionName(expression, locale)).toBeTruthy()
        expect(expressionMeaning(expression, locale)).toBeTruthy()
      }
  })

  it('prints a relative tempo with its qualifier', () => {
    expect(expressionText({ expression: 'mosso', tempoQualifier: 'piu' })).toBe('più mosso')
  })

  it('moves or holds the tempo by its playback value', () => {
    expect(tempoMovedTo('rit')).toBe(0.75)
    expect(tempoHeldAt('stretto')).toBe(1.2)
    expect(tempoMovedTo('dolce')).toBeUndefined()
  })
})

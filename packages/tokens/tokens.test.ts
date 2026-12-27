import { describe, expect, it } from 'vitest'
import tokens from './tokens.json'
import { tokensCss } from './tokens-css'

const written =
  Object.values(
    import.meta.glob<string>('/packages/tokens/tokens.css', {
      query: '?raw',
      import: 'default',
      eager: true,
    }),
  )[0] ?? ''

const spaced = (css: string) => css.replace(/\s+/g, ' ').replace(/ ?([{};]) ?/g, '$1')

describe('tokens.css', () => {
  it('is what tokens.json makes (npm run tokens writes it)', () => {
    expect(spaced(written)).toBe(spaced(tokensCss(tokens)))
  })

  it('names every palette colour as a hex value', () => {
    expect(Object.values(tokens.palette).filter((value) => !/^#[0-9a-f]{6}$/.test(value))).toEqual(
      [],
    )
  })
})
